<script lang="ts">
  import { onMount, type Component } from 'svelte';

  import { afficheBadgeCyberdépart } from '@plateforme/environnement';
  import IllustrationBadge from '$lib/parcours-securisation/animation/IllustrationBadge.svelte';
  import IllustrationHerosParcoursBasique from '$lib/parcours-securisation/animation/IllustrationHerosParcoursBasique.svelte';
  import IllustrationMesure from '$lib/parcours-securisation/animation/IllustrationMesure.svelte';
  import IllustrationPedagogique from '$lib/parcours-securisation/animation/IllustrationPedagogique.svelte';
  import IllustrationTuto from '$lib/parcours-securisation/animation/IllustrationTuto.svelte';
  import { récupèreStatistiquesMSC } from '$lib/passerelles/statistiquesMSC';
  import BlocContenuLanding from '$lib/ui/BlocContenuLanding.svelte';
  import BlocDiagnostic from '$lib/ui/BlocDiagnostic.svelte';
  import HeroLandingPage from '$lib/ui/HeroLandingPage.svelte';
  import Lien from '$lib/ui/Lien.svelte';
  import MotEnExergue from '$lib/ui/MotEnExergue.svelte';

  let organisationsAccompagnées = $state(0);

  type Contenu = {
    titre: string;
    description: string;
    illustration: Component;
  };

  const contenus: Contenu[] = [
    {
      titre: 'Rapides à mettre en place',
      description:
        '12 mesures accessibles, souvent réalisables en quelques minutes pour commencer à vous protéger des cyberattaques.',
      illustration: IllustrationMesure,
    },
    {
      titre: 'Pédagogique',
      description: 'Pas de jargon, on vulgarise la cyber pour vous.',
      illustration: IllustrationPedagogique,
    },
    {
      titre: 'Pratico-pratique',
      description: 'Des tutos et des outils pour vous aider à faire, concrètement.',
      illustration: IllustrationTuto,
    },
    {
      titre: afficheBadgeCyberdépart ? 'Décrochez votre badge Cyberdépart' : 'Validez votre Cyberdépart',
      description:
        "Valorisez vos efforts et l'engagement de votre organisation dans une première démarche de sécurisation.",
      illustration: IllustrationBadge,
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
</script>

<div id="parcours-cyberdepart">
  <div>
    <HeroLandingPage
      description="12 mesures pensées pour les non-spécialistes, applicables en quelques minutes pour commencer à renforcer votre cybersécurité et prendre votre Cyberdépart&#8239;!"
      propriétésFilAriane={{ feuille: 'Protéger mon organisation' }}
      tag={`+${organisationsAccompagnées} organisations déjà accompagnées 🚀`}
      class="hero-landing-page"
    >
      {#snippet titreHtml()}
        Votre cyber&shy;sécurité décolle en <MotEnExergue motif="vague" couleur="cafe-creme">
          12&nbsp;mesures
        </MotEnExergue>
      {/snippet}
      {#snippet actions()}
        <Lien
          apparence="bouton"
          libelle="Je commence à sécuriser"
          taille="lg"
          icone="arrow-right-circle-line"
          iconeADroite
          href={`/modules/1?pageSource=${pageSourceHero}`}
        />
      {/snippet}
      {#snippet illustration()}
        <figure class="illustration">
          <IllustrationHerosParcoursBasique />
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
          href={`/modules/1?pageSource=${pageSourceCTACentral}`}
        />
      </div>
    </dsfr-container>
  </section>

  <section class="section-diagnostic">
    <dsfr-container>
      <BlocDiagnostic
        titre="Vous préférez échanger avec un Aidant cyber&#8239;?"
        labelBouton="Demander un accompagnement gratuit"
        lienBouton="/cyberdepart/diagnostic-gratuit?origine=landing-parcours-cyberdepart"
      >
        {#snippet description()}
          <p class="texte-standard-md">
            Demandez à bénéficier du diagnostic cyberdépart&nbsp;: un accompagnement d’une heure gratuit avec un Aidant
            cyber bénévole.
          </p>
          <ul class="texte-standard-md">
            <li>Réunissez votre direction, les services compétents et votre prestataire informatique.</li>
            <li>Échangez et impulsez une dynamique interne&#8239;!</li>
          </ul>
        {/snippet}
      </BlocDiagnostic>
    </dsfr-container>
  </section>
</div>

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

  .section-diagnostic {
    background-color: var(--background-alt-brown-cafe-creme);
    padding-block: 3.5rem;
  }

  .illustration {
    margin: 0 auto;
    width: 100%;
  }
</style>
