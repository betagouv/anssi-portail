<script lang="ts">
  import { untrack, type Snippet } from 'svelte';

  import Bouton from '@ui/Bouton.svelte';

  type Props = {
    déjàRenseigné?: boolean;
    libelléBouton: string;
    children: Snippet;
  };

  const { déjàRenseigné = false, libelléBouton, children }: Props = $props();

  let affiché = $state(untrack(() => déjàRenseigné));
</script>

{#if affiché}
  {@render children()}
{:else}
  <div class="alignement-debut">
    <Bouton type="secondaire" libelle={libelléBouton} icone="add-line" surClic={() => (affiché = true)} />
  </div>
{/if}
