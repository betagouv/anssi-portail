<script lang="ts">
  import IconeUiKit, { type IconeProps } from '@lab-anssi/ui-kit/composants/Icone.svelte';

  const { nom, taille }: IconeProps = $props();
</script>

<span aria-hidden="true"><IconeUiKit {nom} {taille} /></span>
