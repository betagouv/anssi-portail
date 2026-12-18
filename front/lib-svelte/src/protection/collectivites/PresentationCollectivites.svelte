<script lang="ts">
  import { onMount } from 'svelte';

  import { DonneesStructurees } from '@plateforme/donneesStructurees';
  import { estServeur } from '@plateforme/environnement';
  import { réécritFragmentDepuis } from '@navigation/fragmentDeNavigation.svelte';
  import NavigationTertiaire from '@navigation/NavigationTertiaire.svelte';
  import type { PropriétésFilAriane } from '@ui/filAriane';
  import HerosRiche from '@ui/HerosRiche.svelte';
  import MotEnExergue from '@ui/MotEnExergue.svelte';

  import IllustrationHerosCollectivites from '../animation/IllustrationHerosCollectivites.svelte';
  import Proteger from '../Proteger.svelte';
  import Solutions from './Solutions.svelte';

  let { itemsCyber, guides = [] } = $props();

  const liens = [
    {
      label: 'Protéger ma collectivité',
      fragment: '#proteger',
    },
    {
      label: 'Toutes les solutions pour m’aider',
      fragment: '#solutions',
    },
  ];
  let lienActif = $state('#proteger');
  onMount(() => {
    const fragments = liens.map((lien) => lien.fragment);
    réécritFragmentDepuis(fragments, '&');
  });

  const propriétésFilAriane: PropriétésFilAriane = { feuille: 'Protéger ma collectivité' };
</script>

<DonneesStructurees
  définit={() => ({
    type: 'WebPage',
    filAriane: propriétésFilAriane,
  })}
/>

<HerosRiche
  description="Toutes les collectivités sont exposées au risque de cyber&shy;attaques. En 2025, elles ont notamment représenté 11&nbsp;% des victimes de rançongiciels ou ransomware."
  {propriétésFilAriane}
  variante="vert-clair"
>
  {#snippet titreHtml()}
    Protéger ma <MotEnExergue motif="vague">collecti&shy;vité</MotEnExergue> contre les cyber&shy;attaques
  {/snippet}
  {#snippet illustration()}
    <IllustrationHerosCollectivites />
  {/snippet}
</HerosRiche>

<NavigationTertiaire {liens} centré bind:lienActif />

{#if estServeur}
  <Proteger />
  <Solutions {itemsCyber} {guides} />
{:else if lienActif === '#proteger'}
  <Proteger />
{:else}
  <Solutions {itemsCyber} />
{/if}
