<script lang="ts">
  import Alerte from '$msc/ui/Alerte.svelte';
  import Bouton from '$msc/ui/Bouton.svelte';
  import CaseACocher from '$msc/ui/CaseACocher.svelte';

  import axios, { AxiosError } from '@anssi-portail/axios';

  type Props = {
    identifiantGuide: string;
    surAjout: (libelle: string, nomFichier: string) => Promise<void>;
  };

  const { identifiantGuide, surAjout }: Props = $props();

  let nouveauDocument: File | undefined = $state(undefined);
  let libelleDuLien: string = $state('');
  let succes: boolean = $state(false);
  let erreur = $state('');
  let fichier = $state<HTMLInputElement | undefined>();
  let genereVisuel: boolean = $state(false);

  const surAjoutDocument = async (event: Event): Promise<void> => {
    const target = event.target as HTMLInputElement;
    nouveauDocument = target.files?.[0];
  };

  const ajoute = async () => {
    const formulaire = new FormData();
    if (nouveauDocument) {
      formulaire.append('libelleDuLien', libelleDuLien);
      formulaire.append('genereVisuel', genereVisuel ? 'true' : 'false');
      formulaire.append('document-guide', nouveauDocument);
      try {
        await axios.post(`/api/guides/${identifiantGuide}/documents`, formulaire);
        await surAjout(libelleDuLien, nouveauDocument.name);
        libelleDuLien = '';
        nouveauDocument = undefined;
        genereVisuel = false;
        succes = true;
        erreur = '';
        if (fichier) {
          fichier.value = '';
        }
      } catch (error: unknown) {
        succes = false;
        const erreurAxios = error as AxiosError;
        if (erreurAxios.response) {
          const data = erreurAxios.response.data as { erreur: string };
          if (Array.isArray(data)) {
            erreur = data[0]?.message || "Une erreur est survenue lors de l'ajout du document";
          } else {
            erreur = data.erreur;
          }
        } else {
          erreur = erreurAxios.message;
        }
      }
    }
  };

  $effect(() => {
    const resetAlerte = () =>
      setTimeout(() => {
        succes = false;
        erreur = '';
      }, 15000);
    if (succes || erreur) {
      const timer = resetAlerte();
      return () => clearTimeout(timer);
    }
  });
</script>

<div class="formulaire-ajout">
  <h3>Ajout d'un nouveau document</h3>
  {#if succes}
    <Alerte type="succès" taille="sm" titre="Document en cours d'ajout" estRejetable>
      L'opération peut prendre quelques secondes, vous pouvez rafraichir la page pour vous assurer que le document a
      bien été ajouté.
    </Alerte>
  {:else if erreur}
    <Alerte type="erreur" taille="sm" titre="Erreur lors de l'ajout du document" estRejetable>
      {erreur}
    </Alerte>
  {/if}
  <input
    bind:this={fichier}
    type="file"
    id="document-guide"
    name="document-guide"
    aria-label="Document à ajouter"
    oninput={surAjoutDocument}
  />
  <dsfr-input
    id="libelleDuLien"
    label="Nom du lien de téléchargement"
    onvaluechanged={(e: CustomEvent) => (libelleDuLien = e.detail)}
    value={libelleDuLien}
    hint="Intitulé du bouton servant à télécharger le document sur la page d'un guide"
  ></dsfr-input>
  <CaseACocher
    id="genereVisuel"
    libellé="Générer un visuel à partir du PDF (uniquement si le document est un PDF)"
    bind:coché={genereVisuel}
  ></CaseACocher>
  <Bouton libelle="Ajouter" surClic={ajoute} desactive={!nouveauDocument || !libelleDuLien || !identifiantGuide} />
</div>

<style lang="scss">
  @use '../../../../../front/assets/styles/grille' as *;

  .formulaire-ajout {
    display: flex;
    flex-direction: column;
    gap: 32px;
    padding: 16px 0;
    max-width: taille-pour-colonnes(8);
    margin: auto;
  }

  .formulaire-ajout {
    padding: 16px 0 72px;
  }

  h3 {
    margin: 0;
  }
</style>
