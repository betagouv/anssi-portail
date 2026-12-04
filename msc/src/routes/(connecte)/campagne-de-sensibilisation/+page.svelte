<script lang="ts">
  import { DsfrUpload } from '@lab-anssi/ui-kit';

  import axios from '@anssi-portail/axios';

  import Bouton from '$lib/ui/Bouton.svelte';
  import type { PropriétésFilAriane } from '$lib/ui/filAriane';
  import HerosRiche from '$lib/ui/HerosRiche.svelte';
  import RetourUtilisateurSurContenu from '$lib/ui/RetourUtilisateurSurContenu.svelte';

  import IllustrationHerosKitSensibilisation from './animation/IllustrationHerosCampagneSensibilisation.svelte';
  import { creeArchiveCampagne } from './archiveCampagne.svelte';
  import ModaleAperçu from './ModaleApercu.svelte';
  import Thématique from './Thematique.svelte';
  import { thématiques } from './thematiques';

  const archiveCampagne = creeArchiveCampagne();
  const TAILLE_MAX_LOGO_EN_OCTETS = 2_000_000;
  let aperçuEnCours = $state(false);
  let téléchargementEnCours = $state(false);
  let logoTropVolumineux = $state(false);

  const propriétésFilAriane: PropriétésFilAriane = { feuille: 'Campagne de sensibilisation à personnaliser' };

  const téléchargeLeKit = async () => {
    try {
      téléchargementEnCours = true;
      const { archive } = await archiveCampagne.génère();
      const { téléchargeFichierDansNavigateur } = await import('./manipulationZip');
      téléchargeFichierDansNavigateur(archive, 'ANSSI-Campagne-de-sensibilisation.zip');
    } finally {
      téléchargementEnCours = false;
      const avecLogo = archiveCampagne.logo !== null;
      await axios.post('/evenements/campagne-de-sensibilisation-telechargee', { avecLogo });
    }
  };

  const définisLeLogo = (fichiers: FileList | null) => {
    const fichier = fichiers?.[0] ?? null;
    logoTropVolumineux = fichier !== null && fichier.size > TAILLE_MAX_LOGO_EN_OCTETS;
    archiveCampagne.définisLogo(logoTropVolumineux ? null : fichier);
  };

  const prévisualiser = () => {
    aperçuEnCours = true;
  };
</script>

<HerosRiche
  description="Une campagne pour sensibiliser vos équipes pour les aider à adopter les bonnes pratiques&#8239;! 6 affiches et emails que vous pouvez personnaliser avec votre logo et le nom de votre organisation. À déployer à votre rythme. L’ordre proposé suit une progression logique."
  {propriétésFilAriane}
  titre="Campagne de sensibilisation à personnaliser"
  variante="bleu-clair"
>
  {#snippet illustration()}
    <IllustrationHerosKitSensibilisation />
  {/snippet}
</HerosRiche>

<dsfr-container>
  <div class="encart">
    <div class="section-gauche">
      <h2 class="fr-h5">6 affiches prêtes à imprimer et des courriels prêts à copier</h2>
      <DsfrUpload
        id="logo"
        name="logo"
        label="Ajouter votre logo aux affiches (facultatif)"
        hint="Formats supportés&nbsp;: JPG, PNG. Poids&nbsp;: 2 Mo max. Traité dans votre navigateur, jamais envoyé."
        accept="image/jpeg, image/png, image/jpg"
        status={logoTropVolumineux ? 'error' : 'default'}
        errorMessage="Le logo dépasse la taille maximale de 2 Mo. Choisissez un fichier plus léger."
        onvaluechanged={définisLeLogo}
      />
      <div class="actions">
        <Bouton
          desactive={téléchargementEnCours || logoTropVolumineux}
          icone="download-line"
          libelle="Télécharger le kit"
          surClic={téléchargeLeKit}
        />
        {#if archiveCampagne.logo}
          <Bouton
            type="secondaire"
            icone="eye-line"
            libelle="Afficher l'aperçu"
            titre="Prévisualiser"
            surClic={prévisualiser}
          />
        {/if}
      </div>
    </div>
    <div class="section-droite">
      <img src="/assets/images/campagne-de-sensibilisation/apercu-encart.svg" alt="" />
    </div>
  </div>

  <div class="contenu-kit">
    <h2 class="fr-h4">Contenu du kit</h2>
    <div class="thématiques">
      {#each thématiques as thématique (thématique.titre)}
        <Thématique
          titre={thématique.titre}
          cheminAperçu={thématique.cheminAperçu}
          titreEmail={thématique.titreEmail}
          description={thématique.description}
        />
      {/each}
    </div>
  </div>

  <RetourUtilisateurSurContenu identifiantCible="campagne-de-sensibilisation" typeDeRetour="outil">
    <p class="texte-article-lg">Ce contenu vous a-t-il aidé&#8239;?</p>
  </RetourUtilisateurSurContenu>

  <ModaleAperçu {archiveCampagne} bind:aperçuEnCours></ModaleAperçu>
</dsfr-container>

<style lang="scss">
  @use 'responsive' as *;

  dsfr-container {
    padding-bottom: 3.5rem;

    .encart {
      display: grid;
      width: 100%;
      margin-top: 3rem;
      grid-template-columns: 1fr;

      @include a-partir-de(sm) {
        grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
      }

      border: 1px solid var(--border-default-grey, #ddd);
      background: var(--background-raised-grey, #fff);

      .section-gauche {
        display: flex;
        flex-direction: column;
        padding: 1.5rem;
        gap: 1.5rem;

        h2 {
          margin-bottom: 0;
        }

        .actions {
          display: flex;
          flex-wrap: wrap-reverse;
          gap: 1rem;
        }
      }

      .section-droite {
        display: none;

        @include a-partir-de(sm) {
          display: flex;
          justify-content: center;
          background-color: var(--background-alt-beige-gris-galet, #f9f6f2);
        }
      }
    }

    .contenu-kit {
      margin-top: 2rem;
      margin-bottom: 1rem;

      @include a-partir-de(md) {
        margin-bottom: 2rem;
      }

      h2 {
        margin-bottom: 2rem;
      }

      .thématiques {
        display: grid;
        grid-template-columns: 1fr;
        gap: 1rem;

        @include a-partir-de(md) {
          grid-template-columns: repeat(2, 1fr);
          gap: 1.5rem;
        }
        @include a-partir-de(lg) {
          grid-template-columns: repeat(3, 1fr);
        }
      }
    }

    .texte-article-lg {
      font-weight: bold;
      margin-bottom: 1rem;
    }
  }
</style>
