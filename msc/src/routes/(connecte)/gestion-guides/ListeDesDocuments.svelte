<script lang="ts">
  import Alerte from '$msc/ui/Alerte.svelte';
  import Bouton from '$msc/ui/Bouton.svelte';
  import Lien from '$msc/ui/Lien.svelte';

  import axios from '@anssi-portail/axios';

  export type Document = {
    libelle: string;
    nomFichier: string;
    chemin?: string;
  };

  type Props = {
    identifiantGuide: string;
    nouveauxDocuments: Document[];
  };

  let { identifiantGuide = $bindable(), nouveauxDocuments = $bindable() }: Props = $props();

  let documentsDeLApi = $state<Document[]>([]);
  let succes: boolean = $state(false);
  let erreur = $state('');

  const chargeLesDocumentsDepuisGrist = async () => {
    documentsDeLApi = [];
    if (identifiantGuide === '') return;
    const reponse = await axios.get(`/api/guides/${identifiantGuide}/documents`);
    documentsDeLApi = reponse.data;
    nouveauxDocuments = [];
  };

  const supprimeLeDocument = async (nomFichier: string) => {
    try {
      await axios.delete(`/api/guides/${identifiantGuide}/documents/${nomFichier}`);
      await chargeLesDocumentsDepuisGrist();
      succes = true;
      erreur = '';
    } catch (error) {
      console.error('Erreur lors de la suppression du document :', error);
      succes = false;
      erreur = 'Erreur lors de la suppression du document';
    }
  };

  $effect(() => {
    if (identifiantGuide) {
      chargeLesDocumentsDepuisGrist();
    } else {
      documentsDeLApi = [];
    }
  });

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

<div class="documents">
  <h3>Documents associés</h3>
  {#if succes}
    <Alerte type="succès" taille="sm" titre="Document en cours de suppression" estRejetable>
      Vous pouvez ajouter un autre document ou continuer votre navigation sur le site.
    </Alerte>
  {:else if erreur}
    <Alerte type="erreur" taille="sm" titre="Erreur lors de la suppression du document" estRejetable>
      {erreur}
    </Alerte>
  {/if}
  {#if identifiantGuide}
    {#each documentsDeLApi as { libelle, nomFichier, chemin }, id (id)}
      <div class="document">
        <p>
          <Lien href={chemin ?? '#'} blank libelle={nomFichier} />
        </p>
        <p>{libelle}</p>
        <div class="bouton">
          <Bouton
            taille="md"
            type="tertiaire"
            libelle="Supprimer"
            icone="delete-bin-line"
            surClic={() => supprimeLeDocument(nomFichier)}
          ></Bouton>
        </div>
      </div>
    {/each}
    {#each nouveauxDocuments as { libelle, nomFichier }, id (id)}
      <div class="document">
        <p>
          <msc-lien href="#" blank libelle={nomFichier}></msc-lien>
        </p>
        <p>{libelle}</p>
        <div class="bouton">
          <Bouton taille="md" type="tertiaire" libelle="Ajout en cours" desactive></Bouton>
        </div>
      </div>
    {/each}
  {:else}
    <p>Sélectionnez un guide pour voir les documents associés</p>
  {/if}
</div>

<style lang="scss">
  @use '../../../../../front/assets/styles/responsive' as *;
  @use '../../../../../front/assets/styles/grille' as *;

  .documents {
    display: flex;
    flex-direction: column;
    gap: 32px;
    padding: 16px 0;
    max-width: taille-pour-colonnes(8);
    margin: auto;
  }

  h3,
  p {
    margin: 0;
  }

  .document {
    display: grid;

    p:first-of-type {
      font-weight: bold;
    }

    @include a-partir-de(lg) {
      align-items: start;
      grid-template-columns: 1fr auto;
      grid-template-rows: 1fr 1fr;
      gap: 16px;

      .bouton {
        grid-column: 2;
        grid-row: 1 / span 2;
      }
    }
  }
</style>
