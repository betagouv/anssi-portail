<script lang="ts">
  import { DsfrHeader as DsfrHeaderUiKit } from '@lab-anssi/ui-kit';
  import type { Component, ComponentProps, Snippet } from 'svelte';

  import BadgeAgentAnssi from '@badge-agent-anssi/BadgeAgentAnssi.svelte';
  import ZoneIdentification from '@identification/ZoneIdentification.svelte';
  import LienObservatoire from '@navigation/LienObservatoire.svelte';
  import Navigation from '@navigation/Navigation.svelte';

  // Le plugin Vite convertit les slots du UI Kit en snippets dans les deux builds.
  type SnippetsEntete = Record<
    'beforenavbarbuttons' | 'headerbadge' | 'beforetoolslinks' | 'toolLinksSlot' | 'modalToolLinks' | 'navigation',
    Snippet
  >;
  const DsfrHeader = DsfrHeaderUiKit as unknown as Component<ComponentProps<typeof DsfrHeaderUiKit> & SnippetsEntete>;

  const { sansNavigation = false }: { sansNavigation?: boolean } = $props();
</script>

<DsfrHeader
  id="haut-de-page"
  brandLinkHref="/"
  brandLinkTitle="Retour à l'accueil du site MesServicesCyber - République Française"
  brandLogoTitle="République<br>française"
  hasBrandOperator
  brandOperatorSrc="/assets/images/logo-anssi.svg"
  brandOperatorAlt="MesServicesCyber"
  brandService="MesServicesCyber"
  hasBrandTagline
  brandTagline="Innovation ANSSI"
  hasToolLinks
  menuId="menu-burger-mobile"
  menuModalId="menu-principal-mobile"
  hasNavigation={!sansNavigation}
  navigationId="menu-principal"
>
  {#snippet headerbadge()}
    <BadgeAgentAnssi />
  {/snippet}
  {#snippet toolLinksSlot()}
    <ZoneIdentification />
  {/snippet}
  {#snippet modalToolLinks()}
    <LienObservatoire />
    <ZoneIdentification />
  {/snippet}
  {#snippet beforetoolslinks()}
    <div class="acces-rapides">
      <LienObservatoire />
      <lab-anssi-bouton-suite-cyber-navigation sourceutm="MesServicesCyber"></lab-anssi-bouton-suite-cyber-navigation>
    </div>
  {/snippet}
  {#snippet beforenavbarbuttons()}
    <div>
      <lab-anssi-bouton-suite-cyber-navigation sourceutm="MesServicesCyber"></lab-anssi-bouton-suite-cyber-navigation>
    </div>
  {/snippet}
  {#snippet navigation()}
    {#if !sansNavigation}
      <div id="navigation">
        <Navigation />
      </div>
    {/if}
  {/snippet}
</DsfrHeader>

<style lang="scss">
  :global(.fr-header__operator img) {
    height: 4rem;
  }
  .acces-rapides {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
</style>
