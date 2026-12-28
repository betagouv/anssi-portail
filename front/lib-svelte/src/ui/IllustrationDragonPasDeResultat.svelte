<script lang="ts">
  interface Props {
    petit?: boolean;
  }

  let { petit = false }: Props = $props();
</script>

<img src="/assets/images/illustration-dragon-aucun-resultat.svg" width="175" height="150" alt="" class={{ petit }} />

<style lang="scss">
  .petit {
    max-width: 282px;
  }
</style>
