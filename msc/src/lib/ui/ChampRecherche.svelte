<script lang="ts">
  import { DsfrSearch } from '@lab-anssi/ui-kit';

  interface Props {
    recherche: string;
  }

  let { recherche = $bindable() }: Props = $props();

  const id = $props.id();
</script>

<div class="recherche">
  <DsfrSearch
    placeholder="Rechercher"
    inputId={id}
    inputLabel="Rechercher"
    buttonLabel="Rechercher"
    buttonTitle="Rechercher"
    value={recherche}
    buttonType="button"
    onsearch={(valeur) => (recherche = valeur)}
  />
</div>

<style lang="scss">
  .recherche {
    margin-bottom: 16px;
  }
</style>
