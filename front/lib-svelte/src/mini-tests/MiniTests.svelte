<script lang="ts">
  import axios from 'axios';
  import { onMount } from 'svelte';

  import { DonneesStructurees } from '@plateforme/donneesStructurees';
  import { entréeDePage } from '@seo/donneesStructurees';
  import { profilStore } from '@stores/profil.store';
  import BoutonsPartagePage from '@ui/BoutonsPartagePage.svelte';
  import type { PropriétésFilAriane } from '@ui/filAriane';
  import HerosRiche from '@ui/HerosRiche.svelte';
  import Lien from '@ui/Lien.svelte';
  import Separateur from '@ui/Separateur.svelte';

  import CarteTest from './CarteTest.svelte';
  import HameconnageAnime from './HameconnageAnime.svelte';
  import IllustrationHeroMiniTest from './IllustrationHeroMiniTest.svelte';
  import LaptopAnime from './LaptopAnime.svelte';
  import PlanteAnimee from './PlanteAnimee.svelte';
  import RadarMenaceAnime from './RadarMenaceAnime.svelte';
  import TestVraiFauxAnime from './TestVraiFauxAnime.svelte';

  const estConnecté = $derived(!!$profilStore);

  const propriétésFilAriane: PropriétésFilAriane = { feuille: 'Faire le test !' };

  const réactionsInitiales = { '❤️': 0, '👍': 0, '🔥': 0 };
  const donnéesInitiales = {
    compteurs: {
      MaturiteCyber: 0,
      VraiFaux: 0,
      Exposition: 0,
      ReflexesCyber: 0,
      Hameconnage: 0,
    },
    réactions: {
      MaturiteCyber: réactionsInitiales,
      VraiFaux: réactionsInitiales,
      Exposition: réactionsInitiales,
      ReflexesCyber: réactionsInitiales,
      Hameconnage: réactionsInitiales,
    },
  };
  type DonnéesPage = typeof donnéesInitiales;

  let donnéesPage: DonnéesPage = $state(donnéesInitiales);

  onMount(async () => {
    const réponse = await axios.get('/api/info-mini-tests');
    donnéesPage = { ...donnéesInitiales, ...réponse.data };
  });

  const seuil = 1000;
  const appliqueArrondisAuSeuil = (valeur: number) => (valeur >= seuil ? Math.round(valeur / 100) * 100 : 0);

  const compteursArrondis = $derived({
    MaturitéCyber: appliqueArrondisAuSeuil(donnéesPage.compteurs.MaturiteCyber),
    VraiFaux: appliqueArrondisAuSeuil(donnéesPage.compteurs.VraiFaux),
    Exposition: appliqueArrondisAuSeuil(donnéesPage.compteurs.Exposition),
    ReflexesCyber: appliqueArrondisAuSeuil(donnéesPage.compteurs.ReflexesCyber),
    Hameconnage: appliqueArrondisAuSeuil(donnéesPage.compteurs.Hameconnage),
  });

  const miniTests = {
    MaturiteCyber: { titre: 'Quelle est la maturité cyber de votre organisation\u00a0?', chemin: '/test-maturite' },
    VraiFaux: { titre: 'Cyber\u00ADattaques\u00a0: saurez-vous démêler le vrai du faux\u00a0?', chemin: '/vrai-faux' },
    Exposition: {
      titre: 'Quels types de cyber\u00ADattaques peuvent cibler mon organisation\u202f?',
      chemin: '/exposition',
    },
    ReflexesCyber: {
      titre: 'Comment réagirez-vous en cas de cyber\u00ADattaque\u202f?',
      chemin: '/reflexes-cyber-en-ligne',
    },
    Hameconnage: {
      titre: 'Hameçonnage\u00a0: saurez-vous distinguer le mail légitime du faux\u202f?',
      chemin: '/hameconnage',
    },
  };
</script>

<DonneesStructurees
  définit={({ url }) => {
    return {
      type: 'CollectionPage',
      filAriane: propriétésFilAriane,
      liste: Object.values(miniTests).map(({ titre, chemin }) => entréeDePage(url, titre, chemin)),
    };
  }}
/>

<HerosRiche
  {propriétésFilAriane}
  description="Évaluez votre situation et comprenez mieux les enjeux cyber de votre organisation, simplement et rapidement."
  variante="cafe-creme"
  class="avec-image-fond"
>
  {#snippet titreHtml()}
    Des tests gratuits pour mieux maîtriser les risques cyber
  {/snippet}
  {#snippet illustration()}
    <IllustrationHeroMiniTest />
  {/snippet}
</HerosRiche>

<dsfr-container>
  <div class="contenu-section">
    <div class="cartes">
      <CarteTest
        cible="MaturiteCyber"
        couleurDeFond="--background-alt-green-bourgeon"
        titre={miniTests.MaturiteCyber.titre}
        href={estConnecté ? '/ma-maturite' : miniTests.MaturiteCyber.chemin}
        réactions={donnéesPage?.réactions.MaturiteCyber ?? {}}
        badge={{
          libellé: compteursArrondis.MaturitéCyber ? `+${compteursArrondis.MaturitéCyber} tests réalisés` : undefined,
          accent: 'pink-macaron',
        }}
        estimationEnMinutes={5}
      >
        {#snippet image(survol)}
          <PlanteAnimee {survol} />
        {/snippet}
      </CarteTest>
      <CarteTest
        cible="VraiFaux"
        couleurDeFond="--background-alt-pink-macaron"
        titre={miniTests.VraiFaux.titre}
        href={miniTests.VraiFaux.chemin}
        réactions={donnéesPage?.réactions.VraiFaux ?? {}}
        badge={{
          libellé: compteursArrondis.VraiFaux ? `+${compteursArrondis.VraiFaux} tests réalisés` : undefined,
          accent: 'purple-glycine',
        }}
        estimationEnMinutes={3}
      >
        {#snippet image(survol)}
          <TestVraiFauxAnime {survol} />
        {/snippet}
      </CarteTest>
      <CarteTest
        cible="Exposition"
        couleurDeFond="--background-alt-blue-ecume"
        titre={miniTests.Exposition.titre}
        href={miniTests.Exposition.chemin}
        réactions={donnéesPage?.réactions.Exposition ?? {}}
        badge={{
          libellé: compteursArrondis.Exposition ? `+${compteursArrondis.Exposition} tests réalisés` : undefined,
          accent: 'purple-glycine',
        }}
        estimationEnMinutes={2}
      >
        {#snippet image(survol)}
          <RadarMenaceAnime {survol} />
        {/snippet}
      </CarteTest>
      <CarteTest
        cible="ReflexesCyber"
        couleurDeFond="--background-alt-purple-glycine"
        titre={miniTests.ReflexesCyber.titre}
        href={miniTests.ReflexesCyber.chemin}
        réactions={donnéesPage?.réactions.ReflexesCyber ?? {}}
        badge={{
          libellé: compteursArrondis.ReflexesCyber ? `+${compteursArrondis.ReflexesCyber} tests réalisés` : undefined,
          accent: 'yellow-moutarde',
        }}
        estimationEnMinutes={8}
      >
        {#snippet image(survol)}
          <LaptopAnime {survol} />
        {/snippet}
      </CarteTest>
      <CarteTest
        cible="Hameconnage"
        couleurDeFond="--background-alt-pink-macaron"
        titre={miniTests.Hameconnage.titre}
        href={miniTests.Hameconnage.chemin}
        réactions={donnéesPage?.réactions.Hameconnage ?? {}}
        badge={{
          libellé: compteursArrondis.Hameconnage ? `+${compteursArrondis.Hameconnage} tests réalisés` : undefined,
          accent: 'pink-macaron',
        }}
        estimationEnMinutes={6}
      >
        {#snippet image(survol)}
          <HameconnageAnime {survol} />
        {/snippet}
      </CarteTest>
    </div>
    <BoutonsPartagePage cheminPartagé="/faire-le-test" sujetMail="Tests gratuits pour maîtriser les risques cyber" />
  </div>
</dsfr-container>
<Separateur />
<dsfr-container>
  <div class="contactez-nous">
    <p>Vous souhaitez intégrer nos tests cyber directement sur votre site&#8239;?&nbsp;</p>
    <Lien href="/integrer-webc" libelle="Découvrez comment les intégrer" neutre />
  </div>
</dsfr-container>

<style lang="scss">
  @use '../../../assets/styles/responsive' as *;
  .contenu-section {
    padding-block: 3rem 1.5rem;
    display: flex;
    flex-direction: column;
    gap: 3rem;

    .cartes {
      gap: 1rem;
      display: grid;

      @include a-partir-de(md) {
        grid-template-columns: repeat(2, 1fr);
      }
      @include a-partir-de(xl) {
        gap: 1.5rem;
        grid-template-columns: repeat(3, 1fr);
      }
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
