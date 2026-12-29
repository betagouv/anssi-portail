<script lang="ts">
  import axios from 'axios';
  import { onMount, tick } from 'svelte';

  import { profilChargé, profilStore } from '@identification/profil.store';
  import type { Mesure } from '@parcours-securisation/mesures/mesure';
  import Alerte from '@ui/Alerte.svelte';
  import Bouton from '@ui/Bouton.svelte';
  import Etapier from '@ui/Etapier.svelte';
  import Heros from '@ui/Heros.svelte';
  import { toasterStore } from '@ui/toasts/toaster.store';
  import Toaster from '@ui/toasts/Toaster.svelte';
  import { détecteRendu } from '@utils/rendu.svelte';

  import ApercuDocument from './apercu/ApercuDocument.svelte';
  import ModaleApercu from './apercu/ModaleApercu.svelte';
  import ModaleReinitialisation from './composants/ModaleReinitialisation.svelte';
  import NavigationEtapes from './composants/NavigationEtapes.svelte';
  import { résousCible, type CibleChamp } from './document/ciblesChamps';
  import { créeModèleDocument } from './document/modeleDocument';
  import EtapeApprobation from './etapes/EtapeApprobation.svelte';
  import EtapeExigencesDocuments from './etapes/EtapeExigencesDocuments.svelte';
  import EtapeGouvernance from './etapes/EtapeGouvernance.svelte';
  import EtapeObjectifs from './etapes/EtapeObjectifs.svelte';
  import EtapePerimetre from './etapes/EtapePerimetre.svelte';
  import { EtatPssi } from './etat/etatPssi.svelte';
  import type { DonnéesPssi, NuméroÉtape } from './etat/etatPssi.types';
  import { signaleLeTéléchargementDeLaPssi } from './evenements/signaleLeTelechargement';
  import { effaceBrouillon, enregistreBrouillon, litBrouillon } from './persistance/stockageBrouillon';
  import { préremplisDepuisProfil } from './preremplissage/preremplisDepuisProfil';
  import { nombreÉtapes, titresÉtapes } from './referentiels/etapes';

  const titre = 'Formaliser une PSSI';
  let mesurePssi = $state<Mesure>();
  const propriétésFilAriane = $derived(
    mesurePssi
      ? {
          parents: [
            { nom: 'Protéger mon organisation', lien: '/parcours-complet' },
            { nom: mesurePssi.nomModule, lien: `/modules/${mesurePssi.idModule}` },
            { nom: mesurePssi.phraseAccroche || mesurePssi.titre, lien: '/mesures/PSSI.1' },
          ],
          feuille: titre,
        }
      : { feuille: titre }
  );

  onMount(async () => {
    try {
      const réponse = await axios.get<Mesure>('/api/mesures/PSSI.1');
      mesurePssi = réponse.data;
    } catch {
      // Le générateur reste utilisable si la mesure est indisponible.
    }
  });

  const état = new EtatPssi();
  // La page est montée côté client uniquement : le brouillon peut être lu avant le premier affichage.
  const brouillonRestauré = litBrouillon();
  if (brouillonRestauré) état.restaure(brouillonRestauré);
  const rendu = détecteRendu();

  const documentPssi = $derived(créeModèleDocument(état.données));

  let enTêteFormulaire: HTMLDivElement | undefined = $state();
  let modaleApercuOuverte = $state(false);
  let modaleReinitialisationOuverte = $state(false);
  let téléchargementEnCours = $state(false);
  let premièreÉtapeAffichée = true;
  let changementDEtapeParApercu = false;
  /** Étape vers laquelle l'aperçu défile : elle ne suit pas les changements d'étape provoqués par l'aperçu lui-même. */
  let étapeApercu: NuméroÉtape = $state(état.étape);

  // Un brouillon restauré a la priorité : le profil ne sert qu'à démarrer un formulaire neuf.
  let profilAppliqué = brouillonRestauré !== undefined;

  // Une fois le profil chargé, on préremplit le nom et le secteur de l'organisation, sans écraser de saisie.
  $effect(() => {
    if (profilAppliqué || !$profilChargé) return;
    profilAppliqué = true;
  });

  let minuteurSauvegarde: ReturnType<typeof setTimeout> | undefined;
  let échecEnregistrementSignalé = false;
  let premierPassageSauvegarde = true;

  const enregistreLaProgression = (données: DonnéesPssi, étape: NuméroÉtape) => {
    if (enregistreBrouillon(données, étape) || échecEnregistrementSignalé) return;
    échecEnregistrementSignalé = true;
    toasterStore.erreur(
      'Enregistrement impossible',
      'Vos réponses ne seront pas conservées si vous fermez la page. Téléchargez le document pour ne pas les perdre.'
    );
  };

  // La progression est enregistrée peu après la dernière modification, sans rien envoyer au serveur.
  $effect(() => {
    const données = $state.snapshot(état.données);
    const étape = état.étape;
    if (premierPassageSauvegarde) {
      premierPassageSauvegarde = false;
      return;
    }
    minuteurSauvegarde = setTimeout(() => enregistreLaProgression(données, étape), 300);
    return () => clearTimeout(minuteurSauvegarde);
  });

  /** Évite de perdre les dernières saisies quand la page est fermée avant la fin du délai d'enregistrement. */
  const enregistreAvantDeQuitter = () => {
    if (premierPassageSauvegarde || minuteurSauvegarde === undefined) return;
    clearTimeout(minuteurSauvegarde);
    enregistreLaProgression($state.snapshot(état.données), état.étape);
  };

  const réinitialiseLeFormulaire = () => {
    clearTimeout(minuteurSauvegarde);
    effaceBrouillon();
    // Le formulaire remis à zéro n'est pas réécrit dans le stockage : il le sera à la prochaine saisie.
    premierPassageSauvegarde = true;
    état.réinitialise();
    étapeApercu = 1;
    préremplisDepuisProfil(état.données, $profilStore);
    modaleReinitialisationOuverte = false;
    toasterStore.succes('Réponses effacées', 'Le formulaire est revenu à son état initial.');
    tick().then(() => {
      enTêteFormulaire?.scrollIntoView({ block: 'start' });
      enTêteFormulaire?.focus({ preventScroll: true });
    });
  };

  const titreÉtapeSuivante = $derived(
    état.estDernièreÉtape ? '' : titresÉtapes[(état.étape + 1) as keyof typeof titresÉtapes]
  );

  // À chaque changement d'étape, on ramène le haut du formulaire à l'écran et on y place le focus.
  $effect(() => {
    const étape = état.étape;
    if (premièreÉtapeAffichée) {
      premièreÉtapeAffichée = false;
      return;
    }
    if (changementDEtapeParApercu) {
      changementDEtapeParApercu = false;
      return;
    }
    étapeApercu = étape;
    tick().then(() => {
      enTêteFormulaire?.scrollIntoView({ block: 'start' });
      enTêteFormulaire?.focus({ preventScroll: true });
    });
  });

  const attendProchainAffichage = () => new Promise<void>((résout) => requestAnimationFrame(() => résout()));

  /** Le générateur de fichier n'est chargé qu'au premier téléchargement : il n'alourdit pas l'affichage de la page. */
  const téléchargeLeDocument = async () => {
    if (téléchargementEnCours) return;
    téléchargementEnCours = true;
    try {
      const { créeDocx, nomFichierDocx, typeMimeDocx } = await import('./docx/genereDocx');
      const { téléchargeFichierDansNavigateur } = await import('../utils/telechargement');
      téléchargeFichierDansNavigateur(
        créeDocx(état.données),
        nomFichierDocx(état.données.organisation.nom),
        typeMimeDocx
      );
      void signaleLeTéléchargementDeLaPssi();
      toasterStore.succes(
        'PSSI téléchargée',
        'Le document Word reste modifiable. Les éléments non renseignés apparaissent en orange.'
      );
    } catch {
      toasterStore.erreur('Téléchargement impossible', 'Le document n’a pas pu être généré. Réessayez.');
    } finally {
      téléchargementEnCours = false;
    }
  };

  const nombreMaximalDEssaisDeFocus = 30;
  const nombreMaximalDImagesDAttente = 60;
  const nombreDImagesStables = 3;

  /** L'ouverture d'un accordéon est animée : on attend que sa hauteur ne bouge plus avant de faire défiler la page. */
  const attendQueLaHauteurSeStabilise = async (élément: Element) => {
    let hauteurPrécédente = -1;
    let imagesStables = 0;
    for (let image = 0; image < nombreMaximalDImagesDAttente && imagesStables < nombreDImagesStables; image++) {
      await attendProchainAffichage();
      const hauteur = élément.getBoundingClientRect().height;
      imagesStables = hauteur === hauteurPrécédente ? imagesStables + 1 : 0;
      hauteurPrécédente = hauteur;
    }
  };

  /** Un champ d'un accordéon qui s'ouvre ou d'une modale qui se ferme n'est focalisable qu'après quelques images. */
  const donneLeFocus = async (contrôle: HTMLElement) => {
    for (let essai = 0; essai < nombreMaximalDEssaisDeFocus; essai++) {
      await attendProchainAffichage();
      contrôle.focus({ preventScroll: true });
      if (document.activeElement === contrôle) return;
    }
  };

  /** Un clic sur un élément à compléter de l'aperçu amène à son champ : bonne étape, accordéon ouvert, focus. */
  const allerAuChamp = async (cible: CibleChamp) => {
    const { id, étape } = résousCible(cible);
    modaleApercuOuverte = false;
    if (état.étape !== étape) {
      changementDEtapeParApercu = true;
      état.vaÀLÉtape(étape);
    }
    await tick();
    const champ = document.getElementById(id);
    if (!champ) return;
    const boutonAccordéon = champ
      .closest('.fr-accordion')
      ?.querySelector<HTMLButtonElement>('.fr-accordion__btn[aria-expanded="false"]');
    if (boutonAccordéon) {
      boutonAccordéon.click();
      await tick();
      await attendQueLaHauteurSeStabilise(champ.closest('.fr-collapse') ?? champ);
    }
    await donneLeFocus(champ.querySelector<HTMLElement>('input, textarea, select, button') ?? champ);
    champ.scrollIntoView({ block: 'center' });
  };
</script>

<Heros
  format="banniere"
  theme="clair"
  {titre}
  description="Une PSSI est un document court, signé par le dirigeant, qui fixe la gouvernance, les objectifs et les engagements de l’organisation en matière de sécurité numérique."
  {propriétésFilAriane}
/>

<div class="page">
  <div class="dsfr-container">
    <Alerte type="information" taille="sm" estRejetable>
      Votre progression est enregistrée localement dans votre navigateur et aucune donnée sensible n’est sauvegardée sur
      nos serveurs. Elle sera perdue si vous effacez les données de ce site.
    </Alerte>
    <div class="disposition">
      <div class="formulaire">
        {#if !rendu.estBureau}
          <div class="bouton-apercu">
            <Bouton
              libelle="Afficher l’aperçu"
              type="secondaire"
              icone="eye-line"
              surClic={() => (modaleApercuOuverte = true)}
            />
          </div>
        {/if}

        {#if état.estPremièreÉtape}
          <p class="mention-legale texte-mention-xs">
            Ce générateur n’a valeur ni d’avis juridique ni d’audit. Vous restez responsable de son contenu final, de sa
            conformité et de son approbation par votre dirigeant.
          </p>
        {/if}

        <div class="entete-etape" tabindex="-1" bind:this={enTêteFormulaire}>
          <Etapier
            etapeCourante={état.étape}
            nombreEtapes={nombreÉtapes}
            titreEtapeCourante={titresÉtapes[état.étape]}
            titreEtapeSuivante={titreÉtapeSuivante}
            cacheTitreEtapeSuivante={état.estDernièreÉtape}
          />
        </div>

        {#if état.étape === 1}
          <EtapePerimetre données={état.données} />
        {:else if état.étape === 2}
          <EtapeGouvernance {état} />
        {:else if état.étape === 3}
          <EtapeObjectifs {état} />
        {:else if état.étape === 4}
          <EtapeExigencesDocuments {état} />
        {:else}
          <EtapeApprobation données={état.données} />
        {/if}

        <NavigationEtapes
          estDernièreÉtape={état.estDernièreÉtape}
          estPremièreÉtape={état.estPremièreÉtape}
          surPrécédente={() => état.étapePrécédente()}
          surSuivante={() => état.étapeSuivante()}
          surTéléchargement={téléchargeLeDocument}
          {téléchargementEnCours}
        />
        <div class="reinitialisation">
          <Bouton
            type="secondaire"
            taille="sm"
            icone="delete-line"
            libelle="Réinitialiser"
            surClic={() => (modaleReinitialisationOuverte = true)}
          />
        </div>
      </div>

      {#if rendu.estBureau}
        <aside class="apercu" aria-labelledby="titre-apercu">
          <h2 id="titre-apercu" class="fr-h6">Aperçu de votre PSSI</h2>
          <div class="entete-apercu">
            <p class="aide-apercu texte-mention-xs">
              Cliquez sur un élément à compléter dans l’aperçu pour accéder au champ correspondant dans le formulaire.
            </p>
            <Bouton
              desactive={téléchargementEnCours}
              icone="download-line"
              libelle="Télécharger"
              surClic={téléchargeLeDocument}
            />
          </div>
          <ApercuDocument document={documentPssi} étape={étapeApercu} surChampÀCompléter={allerAuChamp} />
        </aside>
      {/if}
    </div>
  </div>
</div>

<ModaleReinitialisation bind:estOuverte={modaleReinitialisationOuverte} surConfirmation={réinitialiseLeFormulaire} />

{#if !rendu.estBureau}
  <ModaleApercu
    bind:estOuverte={modaleApercuOuverte}
    document={documentPssi}
    étape={état.étape}
    surChampÀCompléter={allerAuChamp}
    surTéléchargement={téléchargeLeDocument}
    {téléchargementEnCours}
  />
{/if}

<svelte:window
  onpagehide={enregistreAvantDeQuitter}
  onvisibilitychange={() => document.hidden && enregistreAvantDeQuitter()}
/>

<Toaster />

<style lang="scss">
  @use '../../../assets/styles/responsive' as *;

  .page {
    padding-block: 2rem 3rem;

    .dsfr-container {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }
  }

  .disposition {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;

    @include a-partir-de(lg) {
      align-items: start;
      display: grid;
      grid-template-columns: minmax(0, 4fr) minmax(0, 3fr);
    }
  }

  .formulaire {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    min-width: 0;
  }

  .apercu {
    --hauteur-maximale-apercu: calc(100vh - 12rem);
    position: sticky;
    top: 1.5rem;

    h2 {
      margin: 0 0 0.5rem;
    }
  }

  .entete-apercu {
    align-items: center;
    display: flex;
    gap: 1rem;
    justify-content: space-between;
    margin: 0 0 1rem;
  }

  .aide-apercu {
    margin: 0;
  }

  .reinitialisation {
    padding-top: 1rem;
  }

  .mention-legale {
    margin: 0;
  }

  .entete-etape:focus {
    outline: none;
  }
</style>
