<script lang="ts">
  import DsfrSearch from '@lab-anssi/ui-kit/dsfr/DsfrSearch.svelte';

  interface Props {
    recherche: string;
  }

  let { recherche = $bindable() }: Props = $props();

  const valide = (valeur: string) => (recherche = valeur);
</script>

<div class="champ-recherche">
  <DsfrSearch
    inputLabel="Rechercher"
    placeholder="Rechercher"
    value={recherche}
    buttonType="button"
    buttonLabel="Rechercher"
    buttonTitle="Rechercher"
    onsearch={valide}
  />
</div>

<style lang="scss">
  .champ-recherche {
    margin-bottom: 16px;
  }
</style>
