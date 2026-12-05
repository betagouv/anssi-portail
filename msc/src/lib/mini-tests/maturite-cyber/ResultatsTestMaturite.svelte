<script lang="ts">
  import { onMount } from 'svelte';

  import { extraisSegmentsDuFragment } from '$lib/navigation/fragmentDeNavigation.svelte';
  import type { IdNiveau } from '$lib/niveaux-maturite/NiveauxMaturite.type';
  import { utiliseProfil } from '$lib/profils/profil.store';
  import type { PropriétésFilAriane } from '$lib/ui/filAriane';
  import Heros from '$lib/ui/Heros.svelte';
  import NavigationTertiaire from '$lib/ui/navigation/NavigationTertiaire.svelte';

  import ComparaisonTest from './ComparaisonTest.svelte';
  import HistoriqueTests from './HistoriqueTests.svelte';
  import PropositionRefaireTest from './PropositionRefaireTest.svelte';
  import ResultatsMonOrganisation from './ResultatsMonOrganisation.svelte';
  import type { InfosOrganisation } from './ResultatsTest.type';

  const profil = utiliseProfil();

  const clesOnglet = ['#votre-organisation', '#comparaison', '#historique'] as const;
  type CleOnglet = (typeof clesOnglet)[number];

  interface Props {
    animeTuiles?: boolean;
    dateRealisation?: Date;
    defilementAutomatique?: boolean;
    idNiveau: IdNiveau;
    infosOrganisation?: InfosOrganisation;
    mode?: 'autonome';
    urlBase?: string;
  }

  let {
    animeTuiles = true,
    dateRealisation,
    defilementAutomatique = true,
    idNiveau,
    infosOrganisation,
    mode,
    urlBase = '',
  }: Props = $props();

  let lienActif: CleOnglet = $state('#votre-organisation');
  let idRésultatTest: string | undefined = $state();

  const changeOngletActif = () => {
    const [onglet, id] = extraisSegmentsDuFragment(window.location.hash);
    const fragmentOnglet = `#${onglet}`;
    idRésultatTest = id;
    lienActif = clesOnglet.includes(fragmentOnglet as CleOnglet)
      ? (fragmentOnglet as CleOnglet)
      : '#votre-organisation';
  };

  onMount(() => {
    window.addEventListener('hashchange', changeOngletActif);
    changeOngletActif();
    return () => window.removeEventListener('hashchange', changeOngletActif);
  });

  const liens = [
    { label: 'Maturité cyber de votre organisation', fragment: '#votre-organisation' },
    { label: 'Historique', fragment: '#historique' },
    { label: 'Comparaison avec d’autres entités', fragment: '#comparaison' },
  ];
  const propriétésFilAriane: PropriétésFilAriane = {
    parents: [{ nom: 'Faire le test !', lien: '/faire-le-test' }],
    feuille: 'Test de maturité cyber',
  };
</script>

<Heros
  description="Votre résultat vous permet de situer votre niveau de maturité cyber actuel et de suivre son évolution au fil de vos actions."
  format="banniere"
  propriétésFilAriane={mode === 'autonome' ? undefined : propriétésFilAriane}
  theme="clair"
  titre="Maturité cyber de votre organisation"
></Heros>

{#if mode !== 'autonome'}
  <PropositionRefaireTest />
{/if}

{#if mode !== 'autonome' && $profil}
  <dsfr-container>
    <NavigationTertiaire {liens} bind:lienActif />
  </dsfr-container>
{/if}

{#if mode === 'autonome' || lienActif === '#votre-organisation'}
  <ResultatsMonOrganisation {animeTuiles} {dateRealisation} {defilementAutomatique} {idNiveau} {mode} {urlBase} />
{:else if lienActif === '#historique' && $profil}
  <HistoriqueTests {idRésultatTest} />
{:else if $profil}
  {#key infosOrganisation}
    <ComparaisonTest {infosOrganisation} niveauCourant={idNiveau} />
  {/key}
{/if}
