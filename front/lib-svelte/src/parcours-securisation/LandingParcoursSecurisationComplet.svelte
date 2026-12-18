<script lang="ts">
  import { onMount, type Component } from 'svelte';

  import { DonneesStructurees } from '@plateforme/donneesStructurees';
  import { récupèreStatistiquesMSC } from '@passerelles/statistiquesMSC';
  import { référence } from '@seo/donneesStructurees';
  import BlocContenuLanding from '@ui/BlocContenuLanding.svelte';
  import HeroLandingPage from '@ui/HeroLandingPage.svelte';
  import MotEnExergue from '@ui/MotEnExergue.svelte';

  import Lien from '../ui/Lien.svelte';
  import IllustrationHerosParcoursComplet from './animation/IllustrationHerosParcoursComplet.svelte';
  import IllustrationModules from './animation/IllustrationModules.svelte';
  import IllustrationPedagogique from './animation/IllustrationPedagogique.svelte';
  import IllustrationProgression from './animation/IllustrationProgression.svelte';
  import IllustrationRecyf from './animation/IllustrationRecyf.svelte';

  let organisationsAccompagnées = $state(0);

  type Contenu = {
    titre: string;
    description: string;
    illustration: Component;
  };

  const contenus: Contenu[] = [
    {
      titre: 'Un programme complet',
      description:
        "6 modules pour protéger votre organisation des risques les plus courants : perte de maîtrise, exposition, failles exploitées, usurpation d'identité, crise subie.",
      illustration: IllustrationModules,
    },
    {
      titre: 'Basé sur ReCyF',
      description:
        "Simplifiée et accompagnée d'explications pédagogiques, chaque mesure prend racine dans le référentiel cyber français (ReCyF)",
      illustration: IllustrationRecyf,
    },
    {
      titre: 'Pédagogique',
      description: 'Pas de jargon, on vulgarise la cyber pour vous.',
      illustration: IllustrationPedagogique,
    },
    {
      titre: 'Suivez votre progression',
      description:
        'Avancez à votre rythme, module par module. Visualisez votre progression à tout moment et partagez vos résultats avec votre direction ou votre prestataire.',
      illustration: IllustrationProgression,
    },
  ];

  let pageSourceHero = $state('');
  let pageSourceCTACentral = $state('');

  onMount(async () => {
    pageSourceHero = `${window.location.pathname}-hero`;
    pageSourceCTACentral = `${window.location.pathname}-cta-central`;
    const { démarchesDeSécurisationArrondies } = await récupèreStatistiquesMSC();
    organisationsAccompagnées = démarchesDeSécurisationArrondies;
  });
  const propriétésFilAriane = { feuille: 'Protéger mon organisation' };
</script>

<DonneesStructurees
  définit={({ url }) => ({
    type: 'WebPage',
    filAriane: propriétésFilAriane,
    entitéPrincipale: {
      '@type': 'GovernmentService',
      name: 'Parcours de sécurisation complet',
      serviceType: 'Accompagnement à la cybersécurité',
      provider: référence(url, 'organization', '/'),
    },
  })}
/>

<div>
  <HeroLandingPage
    description="Accédez à 6 modules élaborés pour protéger votre organisation contre les risques cyber les plus courants et pour vous accompagner dans la mise en œuvre des mesures du ReCyF."
    {propriétésFilAriane}
    tag={`+${organisationsAccompagnées} organisations déjà accompagnées 🚀`}
    class="hero-landing-page"
  >
    {#snippet titreHtml()}
      Engagez votre organisa&shy;tion dans une <MotEnExergue motif="vague" couleur="cafe-creme">démarche</MotEnExergue>
      <MotEnExergue motif="vague" couleur="cafe-creme" petit>cyber</MotEnExergue> complète
    {/snippet}
    {#snippet actions()}
      <Lien
        apparence="bouton"
        libelle="Je commence à sécuriser"
        taille="lg"
        icone="arrow-right-circle-line"
        iconeADroite
        href={`/parcours-complet?pageSource=${pageSourceHero}`}
      />
    {/snippet}
    {#snippet illustration()}
      <figure class="illustration">
        <IllustrationHerosParcoursComplet />
      </figure>
    {/snippet}
  </HeroLandingPage>

  <div class="section-tuiles">
    <dsfr-container class="conteneur-tuiles">
      <lab-anssi-carrousel-tuiles>
        <dsfr-tile title="Gratuit" action-markup="false" no-link size="sm" markup-level="2"></dsfr-tile>
        <dsfr-tile title="Conçu par l'agence cyber de l'État" action-markup="false" no-link size="sm" markup-level="2"
        ></dsfr-tile>
        <dsfr-tile title="100% en ligne" action-markup="false" no-link size="sm" markup-level="2"></dsfr-tile>
      </lab-anssi-carrousel-tuiles>
    </dsfr-container>
  </div>
</div>

<section class="section-contenu">
  <dsfr-container>
    <div class="blocs-contenu">
      {#each contenus as contenu, index (contenu.titre)}
        {@const Illustration = contenu.illustration}
        <BlocContenuLanding
          titre={contenu.titre}
          description={contenu.description}
          alignement={index % 2 === 0 ? 'texte-gauche' : 'texte-droite'}
        >
          {#snippet illustration()}
            <Illustration />
          {/snippet}
        </BlocContenuLanding>
      {/each}
    </div>

    <div class="cta-central">
      <Lien
        apparence="bouton"
        libelle="Je commence à sécuriser"
        taille="lg"
        icone="arrow-right-circle-line"
        iconeADroite
        href={`/parcours-complet?pageSource=${pageSourceCTACentral}`}
      />
    </div>
  </dsfr-container>
</section>

<style lang="scss">
  .section-tuiles {
    lab-anssi-carrousel-tuiles {
      margin-block-start: -2.5rem;
    }
  }

  .section-contenu {
    padding-block: 6rem;

    .blocs-contenu {
      display: flex;
      flex-direction: column;
      gap: 3.5rem;
      margin-block-end: 3.5rem;
    }

    .cta-central {
      text-align: center;
    }
  }

  .illustration {
    margin: 0 auto;
    width: 100%;
  }
</style>
