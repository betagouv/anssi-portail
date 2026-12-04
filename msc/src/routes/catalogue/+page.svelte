<script lang="ts">
  import Catalogue from '$msc/catalogue/Catalogue.svelte';

  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

<div id="catalogue">
  <Catalogue
    itemsCyber={data.itemsCyber}
    repartition={data.repartition}
    guides={data.guides}
    afficheEncartParcours={data.afficheEncartParcours}
  />
</div>

<style lang="scss">
  #catalogue {
    display: flex;
    flex-direction: column;
    position: relative;
  }
</style>
