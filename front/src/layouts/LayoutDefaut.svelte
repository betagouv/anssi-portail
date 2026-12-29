<script lang="ts">
  import { onMount, type Component, type Snippet } from 'svelte';

  import EnteteSite from '@ui/EnteteSite.svelte';
  import PiedDePage from '@ui/PiedDePage.svelte';

  import type { Page } from '../page';

  const {
    layout,
    children,
    utilisateurConnecté,
  }: { layout?: Page['layout']; children: Snippet; utilisateurConnecté: boolean } = $props();
  const sansMenu = $derived(layout === 'sans-menu');
  let Bandeau = $state.raw<Component>();
  let Avis = $state.raw<Component>();
  let Aide = $state.raw<Component>();
  onMount(() => {
    if (sansMenu) return;
    void import('@maintenance/BandeauMaintenance.svelte').then((m) => (Bandeau = m.default));
    void import('@avis-utilisateur/AvisUtilisateur.svelte').then((m) => (Avis = m.default));
    void import('@centre-aide/CentreAide.svelte').then((m) => (Aide = m.default));
  });
</script>

<div id="entete-site"><EnteteSite {layout} {utilisateurConnecté} /></div>
<main id="contenu">
  {#if !sansMenu}
    <div id="bandeau-maintenance">
      {#if Bandeau}<Bandeau />{/if}
    </div>
    <div id="avis-utilisateur">
      {#if Avis}<Avis />{/if}
    </div>
  {/if}
  {@render children()}
  {#if !sansMenu}<div id="centre-aide">
      {#if Aide}<Aide />{/if}
    </div>{/if}
</main>
<div id="pied-de-page"><PiedDePage /></div>
