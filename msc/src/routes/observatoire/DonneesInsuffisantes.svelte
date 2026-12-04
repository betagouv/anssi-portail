<script lang="ts">
  import CarteDonnees from '$msc/graphiques/CarteDonnees.svelte';
  import { formateDate } from '$msc/observatoire/formatage';

  interface Props {
    id: string;
    titre: string;
    infobulle?: string;
    source: string;
    date: Date | null;
  }

  let { id, titre, infobulle, source, date }: Props = $props();
</script>

<CarteDonnees {id} {titre} {infobulle} {source} date={date ? formateDate(date) : undefined}>
  <p class="message">Pas assez de données pour afficher un résultat avec ces filtres.</p>
</CarteDonnees>

<style lang="scss">
  .message {
    color: var(--text-mention-grey);
    text-align: center;
    padding: 1rem 0;
    margin: 0;
  }
</style>
