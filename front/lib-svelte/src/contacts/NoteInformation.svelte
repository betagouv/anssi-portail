<script lang="ts">
  const { espacé = false }: { espacé?: boolean } = $props();
</script>

<p class={['texte-mention-xs', { espace: espacé }]}>
  Ces contacts sont fournis à titre indicatif et leur pertinence peut varier selon les spécificités de votre
  organisation. Contactez toujours en priorité les personnes responsables au sein de votre organisation.
</p>

<style lang="scss">
  @use '../../../assets/styles/responsive' as *;

  p {
    margin: 0;
    align-self: flex-start;
  }

  .espace {
    margin-bottom: 40px;

    @include a-partir-de(md) {
      margin-bottom: 24px;
    }
  }
</style>
