<script lang="ts">
  import { onMount } from 'svelte';

  import axios, { isAxiosError } from '@anssi-portail/axios';

  import ConfirmationCreationDemandeAide from '$lib/demande-aide-mon-aide-cyber/ConfirmationCreationDemandeAide.svelte';
  import type {
    CorpsAPIDemandeAide,
    DonneesFormulaireDemandeAide,
  } from '$lib/demande-aide-mon-aide-cyber/DonneesFormulaireDemandeAide';
  import FoireAuxQuestions from '$lib/demande-aide-mon-aide-cyber/FoireAuxQuestions.svelte';
  import IllustrationDemandeAide from '$lib/demande-aide-mon-aide-cyber/IllustrationDemandeAide.svelte';
  import HerosRiche from '$lib/ui/HerosRiche.svelte';
  import Lien from '$lib/ui/Lien.svelte';
  import MotEnExergue from '$lib/ui/MotEnExergue.svelte';
  import Separateur from '$lib/ui/Separateur.svelte';
  import { collecteLesErreurs } from '$lib/utils/erreurApi';

  import type { PageProps } from './$types';
  import DialogueSortieDiagnostic from './DialogueSortieDiagnostic.svelte';
  import FormulaireDemandeAide from './FormulaireDemandeAide.svelte';

  let { data }: PageProps = $props();
  let formulaireDemandeAide: FormulaireDemandeAide | undefined = $state();
  let enSucces = $state(false);
  let formulaireSoumis = $state(false);
  let erreurs = $state('');
  let origine: string | null = $state(null);

  let enCoursEnvoi = $state(false);
  let dialogueSortie: DialogueSortieDiagnostic | undefined = $state();

  onMount(() => {
    const parametres = new URLSearchParams(window.location.search);
    origine = parametres.get('mtm_campaign');
    if (!origine) {
      origine = parametres.get('origine');
    }

    const body = document.querySelector('body')!;

    const ecouteSortieSouris = (e: MouseEvent) => {
      const positionEnHauteur = e.pageY;
      if (positionEnHauteur < 250 && !enSucces) {
        body.removeEventListener('mousemove', ecouteSortieSouris);
        localStorage.setItem('sortieDiagnosticAffichee', 'true');
        dialogueSortie?.affiche();
      }
    };

    if (localStorage.getItem('sortieDiagnosticAffichee') === null) {
      setTimeout(() => body.addEventListener('mousemove', ecouteSortieSouris), 7000);
    }
  });

  const soumetsFormulaire = async (donnees: DonneesFormulaireDemandeAide) => {
    formulaireSoumis = true;
    if (!formulaireDemandeAide?.estValide()) return;

    try {
      enCoursEnvoi = true;

      const { email, cguSontValidees, emailUtilisateurMAC, entite, identifiantAidant } = donnees;
      const corps: CorpsAPIDemandeAide = {
        ...(origine && { origine }),
        entiteAidee: {
          email,
          departement: entite.departement,
          raisonSociale: entite.nom,
          siret: entite.siret,
        },
        validationCGU: cguSontValidees,
        ...(emailUtilisateurMAC && { emailAidant: emailUtilisateurMAC }),
        ...(identifiantAidant && { identifiantAidant }),
      };
      const reponse = await axios.post('/api/mon-aide-cyber/demandes-aide', corps);
      if (reponse.status === 201) {
        enSucces = true;
      }
    } catch (e) {
      if (isAxiosError(e)) {
        erreurs = collecteLesErreurs(e.response?.data).join('\n');
      }
    } finally {
      enCoursEnvoi = false;
    }
  };
</script>

<div id="demande-aide-mon-aide-cyber">
  <DialogueSortieDiagnostic bind:this={dialogueSortie} />

  <HerosRiche
    badges={[
      { label: 'Rapide (1h)', accent: 'purple-glycine' },
      { label: 'Dans vos locaux ou en visio', accent: 'purple-glycine' },
    ]}
    description="Prenez votre cyberdépart&#8239;! Profitez d’un premier diagnostic cyber gratuit accompagné par un Aidant cyber et recevez 6 recommandations prioritaires à mettre en place pour améliorer la cybersécurité de votre organisation."
    propriétésFilAriane={{ feuille: 'Diagnostic cyberdépart' }}
    variante="cafe-creme"
  >
    {#snippet titreHtml()}
      Protégez votre organisa&shy;tion contre les <MotEnExergue motif="gribouillis">cyber&shy;attaques</MotEnExergue>
    {/snippet}
    {#snippet illustration()}
      <IllustrationDemandeAide statistiques={data.statistiques} />
    {/snippet}
  </HerosRiche>

  <dsfr-container class="zone-formulaire cafe-creme">
    <div class="contenu-section">
      {#if !enSucces}
        <FormulaireDemandeAide
          bind:this={formulaireDemandeAide}
          surFormulaireSoumis={soumetsFormulaire}
          {formulaireSoumis}
          {enCoursEnvoi}
          {erreurs}
          id="demande-diagnostic"
        />
      {:else}
        <ConfirmationCreationDemandeAide niveauTitre={2} />
      {/if}
      <p class="texte-mention-xs">
        Ce diagnostic proposé par l'État n'est pas adapté aux particuliers et aux entreprises mono-salariées.
      </p>
    </div>
  </dsfr-container>
  <dsfr-container class="zone-faq">
    <div class="contenu-section">
      <h2 class="fr-h6">Questions les plus fréquentes</h2>
      <FoireAuxQuestions niveauTitre={3} />
    </div>
  </dsfr-container>
  <Separateur />
  <dsfr-container>
    <div class="contactez-nous">
      <p>Vous souhaitez intégrer notre demande de diagnostic cyber directement sur votre site&#8239;?&nbsp;</p>
      <Lien href="/integrer-webc" libelle="Découvrez comment l'intégrer" neutre />
    </div>
  </dsfr-container>
</div>

<style lang="scss">
  @use '../../../styles/responsive' as *;

  h2 {
    margin: 0;
    margin-bottom: 24px;
    font-size: 1.25rem;
    font-weight: 700;
    line-height: 1.75rem;
  }

  .zone-formulaire {
    padding: 0 0 48px 0;
    --fond: var(--controle-segmente-courant-fond);
    &.cafe-creme {
      --fond: var(--background-alt-brown-cafe-creme);
      margin-top: -76px;
    }

    background: linear-gradient(to bottom, var(--fond) 0px, var(--fond) 96px, white 0, white 100%);

    .contenu-section {
      max-width: 792px;

      .texte-mention-xs {
        margin: 1rem 0 0;
      }
    }
  }

  .zone-faq {
    padding: 0 0 3rem 0;

    .contenu-section {
      max-width: 792px;
    }
  }

  .contactez-nous {
    display: flex;
    flex-wrap: wrap;

    margin-top: 1.5rem;
    margin-bottom: 3rem;

    p {
      margin: 0;
    }
  }
</style>
