<script lang="ts">
  import type { ItemCyber } from '$lib/catalogue/Catalogue.types';
  import { itemsCyber } from '$lib/fiches/registre';
  import Proteger from '$lib/protection/Proteger.svelte';
  import type { PropriétésFilAriane } from '$lib/ui/filAriane';
  import HerosRiche from '$lib/ui/HerosRiche.svelte';
  import MotEnExergue from '$lib/ui/MotEnExergue.svelte';
  import OngletsDePage from '$lib/ui/navigation/OngletsDePage.svelte';

  import type { PageProps } from './$types';
  import IllustrationHerosCollectivites from './animation/IllustrationHerosCollectivites.svelte';
  import Solutions from './Solutions.svelte';

  let { data }: PageProps = $props();
  const onglets = [
    {
      label: 'Protéger ma collectivité',
      id: 'proteger',
    },
    {
      label: 'Toutes les solutions pour m’aider',
      id: 'solutions',
    },
  ];
  let lienActif = $state('#proteger');
  const propriétésFilAriane: PropriétésFilAriane = { feuille: 'Protéger ma collectivité' };
</script>

<div id="collectivites">
  <HerosRiche
    description="Toutes les collectivités sont exposées au risque de cyberattaques. En 2025, elles ont notamment représenté 11&nbsp;% des victimes de rançongiciels ou ransomware."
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

  <OngletsDePage {onglets} bind:lienActif>
    {#snippet children(fragment)}
      {#if fragment === '#proteger'}
        <Proteger />
      {:else}
        <Solutions actif={lienActif === fragment} itemsCyber={itemsCyber as ItemCyber[]} guides={data.guides} />
      {/if}
    {/snippet}
  </OngletsDePage>
</div>
