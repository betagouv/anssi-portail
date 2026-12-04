<script lang="ts">
  import Proteger from '$msc/protection/Proteger.svelte';
  import type { PropriétésFilAriane } from '$msc/ui/filAriane';
  import HerosRiche from '$msc/ui/HerosRiche.svelte';
  import MotEnExergue from '$msc/ui/MotEnExergue.svelte';

  import IllustrationHerosEntreprises from './animation/IllustrationHerosEntreprises.svelte';

  const propriétésFilAriane: PropriétésFilAriane = { feuille: 'Protéger mon entreprise contre les cyberattaques' };
</script>

<div id="entreprises">
  <HerosRiche
    description="Toutes les entreprises sont exposées au risque de cyberattaques. En 2025, les TPE/PME et ETI ont notamment représenté 48&nbsp;% des victimes de rançongiciels ou ransomware représentant les premières entités visées."
    {propriétésFilAriane}
    variante="vert-clair"
  >
    {#snippet titreHtml()}
      Protéger mon <MotEnExergue motif="vague">entre&shy;prise</MotEnExergue> contre les cyber&shy;attaques
    {/snippet}
    {#snippet illustration()}
      <IllustrationHerosEntreprises />
    {/snippet}
  </HerosRiche>

  <Proteger />
</div>
