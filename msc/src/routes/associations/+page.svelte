<script lang="ts">
  import Proteger from '$msc/protection/Proteger.svelte';
  import type { PropriétésFilAriane } from '$msc/ui/filAriane';
  import HerosRiche from '$msc/ui/HerosRiche.svelte';
  import MotEnExergue from '$msc/ui/MotEnExergue.svelte';

  import IllustrationHerosAssociations from './animation/IllustrationHerosAssociations.svelte';

  const propriétésFilAriane: PropriétésFilAriane = { feuille: 'Protéger mon association' };
</script>

<div id="associations">
  <HerosRiche
    description="Les associations sont aussi concernées par le risque de cyberattaques. Elles peuvent être la cible de campagnes de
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
</div>
