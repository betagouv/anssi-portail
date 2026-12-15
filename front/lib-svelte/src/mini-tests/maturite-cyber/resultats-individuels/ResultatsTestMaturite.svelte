<script lang="ts">
  import { onMount } from 'svelte';

  import { extraisSegmentsDuFragment } from '@navigation/fragmentDeNavigation.svelte';
  import NavigationTertiaire from '@navigation/NavigationTertiaire.svelte';
  import type { IdNiveau } from '@niveaux-maturite/NiveauxMaturite.type';
  import { profilStore } from '@stores/profil.store';
  import EnteteAutonome from '@ui/EnteteAutonome.svelte';
  import type { PropriétésFilAriane } from '@ui/filAriane';
  import Heros from '@ui/Heros.svelte';
  import Lien from '@ui/Lien.svelte';

  import ComparaisonTest from './comparaison/ComparaisonTest.svelte';
  import HistoriqueTests from './historique/HistoriqueTests.svelte';
  import ResultatsMonOrganisation from './organisation/ResultatsMonOrganisation.svelte';

  const clésOnglet = ['#votre-organisation', '#comparaison', '#historique'] as const;
  type CléOnglet = (typeof clésOnglet)[number];

  interface Props {
    dateRealisation?: Date;
    defilementAutomatique?: boolean;
    idNiveau: IdNiveau;
    mode?: 'autonome';
    urlBase?: string;
  }

  let { dateRealisation, defilementAutomatique = true, idNiveau, mode, urlBase = '' }: Props = $props();

  let lienActif: CléOnglet = $state('#votre-organisation');
  let idRésultatTest: string | undefined = $state();

  const changeOngletActif = () => {
    const [onglet, id] = extraisSegmentsDuFragment(window.location.hash);
    const fragmentOnglet = `#${onglet}`;
    idRésultatTest = id;
    lienActif = clésOnglet.includes(fragmentOnglet as CléOnglet)
      ? (fragmentOnglet as CléOnglet)
      : '#votre-organisation';
  };

  onMount(() => {
    window.addEventListener('hashchange', changeOngletActif);
    changeOngletActif();
    return () => window.removeEventListener('hashchange', changeOngletActif);
  });

  const liens: { label: string; fragment: CléOnglet }[] = [
    { label: 'Maturité cyber de votre organisation', fragment: '#votre-organisation' },
    { label: 'Historique', fragment: '#historique' },
    { label: 'Comparaison avec d’autres entités', fragment: '#comparaison' },
  ];

  const propriétésFilAriane: PropriétésFilAriane = {
    parents: [{ nom: 'Faire le test !', lien: '/faire-le-test' }],
    feuille: 'Test de maturité cyber',
  };
</script>

{#if mode === 'autonome'}
  <dsfr-container>
    <EnteteAutonome {urlBase} />
  </dsfr-container>
{:else}
  <Heros
    description="Votre résultat vous permet de situer votre niveau de maturité cyber actuel et de suivre son évolution au fil de vos actions."
    format="banniere"
    {propriétésFilAriane}
    theme="clair"
    titre="Maturité cyber de votre organisation"
  ></Heros>
{/if}

{#if mode !== 'autonome' && $profilStore}
  <dsfr-container class="navigation-resultats">
    <p>
      Vous avez mené un plan d'action cyber et souhaitez mesurer vos progrès&#8239;?
      <Lien href="/test-maturite" libelle="Refaire le test" />
    </p>

    <NavigationTertiaire {liens} bind:lienActif />
  </dsfr-container>
{/if}

{#if mode === 'autonome' || lienActif === '#votre-organisation'}
  <div class:conteneur-resultat={mode !== 'autonome'}>
    <ResultatsMonOrganisation {dateRealisation} {defilementAutomatique} {idNiveau} {mode} {urlBase} />
  </div>
{:else if lienActif === '#historique' && $profilStore}
  <HistoriqueTests {idRésultatTest} />
{:else if $profilStore}
  <ComparaisonTest />
{/if}

<style lang="scss">
  .navigation-resultats {
    padding-top: 3rem;
  }

  .conteneur-resultat {
    margin-top: 2rem;
  }
</style>
