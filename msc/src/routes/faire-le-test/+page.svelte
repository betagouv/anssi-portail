<script lang="ts">
  import { utiliseProfil } from '$msc/stores/profil.store';
  import BoutonsPartagePage from '$msc/test-maturite/BoutonsPartagePage.svelte';
  import type { PropriétésFilAriane } from '$msc/ui/filAriane';
  import HerosRiche from '$msc/ui/HerosRiche.svelte';
  import Lien from '$msc/ui/Lien.svelte';
  import Separateur from '$msc/ui/Separateur.svelte';
  import { onMount } from 'svelte';

  import axios from '@anssi-portail/axios';

  import HameconnageAnime from './animation/HameconnageAnime.svelte';
  import IllustrationHeroMiniTest from './animation/IllustrationHeroMiniTest.svelte';
  import LaptopAnime from './animation/LaptopAnime.svelte';
  import PlanteAnimee from './animation/PlanteAnimee.svelte';
  import RadarMenaceAnime from './animation/RadarMenaceAnime.svelte';
  import TestVraiFauxAnime from './animation/TestVraiFauxAnime.svelte';
  import CarteTest from './CarteTest.svelte';

  const profil = utiliseProfil();

  const estConnecté = $derived(!!$profil);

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
</script>

<div id="mini-tests">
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
          couleur="green-bourgeon"
          titre="Quelle est la maturité cyber de votre organisation&nbsp?"
          href={estConnecté ? '/ma-maturite' : '/test-maturite'}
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
          couleur="pink-macaron"
          titre="Cyberattaques&nbsp: saurez-vous démêler le vrai du faux&nbsp?"
          href="/vrai-faux"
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
          couleur="blue-ecume"
          titre="Quels types de cyberattaques peuvent cibler mon organisation&#8239;?"
          href="/exposition"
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
          couleur="purple-glycine"
          titre="Comment réagirez-vous en cas de cyberattaque&#8239;?"
          href="/reflexes-cyber-en-ligne"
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
          couleur="pink-macaron"
          titre="Hameçonnage&nbsp;: saurez-vous distinguer le mail légitime du faux&#8239;?"
          href="/hameconnage"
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
</div>

<style lang="scss">
  @use '../../../../front/assets/styles/responsive' as *;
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
