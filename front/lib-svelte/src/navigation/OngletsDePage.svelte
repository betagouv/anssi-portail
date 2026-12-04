<script lang="ts">
  import type { Snippet } from 'svelte';

  import NavigationTertiaire from './NavigationTertiaire.svelte';

  type Props = {
    onglets: { label: string; id: string }[];
    lienActif: string;
    espacé?: boolean;
    children: Snippet<[string]>;
  };
  let { onglets, lienActif = $bindable(), espacé, children }: Props = $props();

  const liens = $derived(onglets.map(({ label, id }) => ({ label, fragment: `#${id}` })));
</script>

<div class="navigation">
  <NavigationTertiaire {liens} centré bind:lienActif />
</div>
<noscript>
  <nav aria-label="Dans cette page">
    {#each onglets as { id, label } (id)}
      <a href={`#${id}`}>{label}</a>
    {/each}
  </nav>
</noscript>

<div class="panneaux" class:espacé>
  {#each onglets as { id } (id)}
    {@const fragment = `#${id}`}
    <div {id} class="panneau" hidden={lienActif !== fragment}>
      {@render children(fragment)}
    </div>
  {/each}
</div>

<style>
  .panneaux.espacé {
    padding-top: 24px;
  }
  /* Le fragment reste dans le navigateur. :target sélectionne le bon panneau dès le premier affichage. */
  .panneaux:has(:global(:target)) > .panneau {
    display: none;
  }
  .panneaux > .panneau:target,
  .panneaux > .panneau:has(:global(:target)) {
    display: block;
  }
  @media (scripting: none) {
    .navigation {
      display: none;
    }
    nav {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 1rem;
    }
  }
</style>
