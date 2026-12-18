<script lang="ts">
  import { DonneesStructurees } from '@plateforme/donneesStructurees';
  import type { PropriétésFilAriane } from '@ui/filAriane';
  import HerosRiche from '@ui/HerosRiche.svelte';
  import MotEnExergue from '@ui/MotEnExergue.svelte';

  import IllustrationHerosAssociations from '../animation/IllustrationHerosAssociations.svelte';
  import Proteger from '../Proteger.svelte';

  const propriétésFilAriane: PropriétésFilAriane = { feuille: 'Protéger mon association' };
</script>

<DonneesStructurees
  définit={() => ({
    type: 'WebPage',
    filAriane: propriétésFilAriane,
  })}
/>

<HerosRiche
  description="Les associations sont aussi concernées par le risque de cyber&shy;attaques. Elles peuvent être la cible de campagnes de
        hameçonnage / phishing ou de rançongiciels / ransomwares. Il n'est pas trop tard pour agir et des solutions existent&#8239;!"
  {propriétésFilAriane}
  variante="vert-clair"
>
  {#snippet titreHtml()}
    Protéger mon <MotEnExergue motif="vague">associa&shy;tion</MotEnExergue> contre les cyber&shy;attaques
  {/snippet}
  {#snippet illustration()}
    <IllustrationHerosAssociations />
  {/snippet}
</HerosRiche>

<Proteger />
