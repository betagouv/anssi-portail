<script lang="ts">
  import SuiteCyber from '@lab-anssi/ui-kit/composants/suite-cyber/SuiteCyber.svelte';
  import DsfrHeaderUiKit from '@lab-anssi/ui-kit/dsfr/DsfrHeader.svelte';
  import DsfrSkipLink from '@lab-anssi/ui-kit/dsfr/DsfrSkipLink.svelte';
  import type { Component, ComponentProps, Snippet } from 'svelte';

  import BadgeAgentAnssi from '@badge-agent-anssi/BadgeAgentAnssi.svelte';
  import { profilChargé, profilStore } from '@identification/profil.store.ts';
  import ZoneIdentification from '@identification/ZoneIdentification.svelte';
  import LienObservatoire from '@navigation/LienObservatoire.svelte';
  import Navigation from '@navigation/Navigation.svelte';

  const marque = {
    id: 'haut-de-page',
    brandLinkHref: '/',
    brandLinkTitle: "Retour à l'accueil du site MesServicesCyber - République Française",
    brandLogoTitle: 'République<br>française',
    hasBrandOperator: true,
    brandOperatorSrc: '/assets/images/logo-anssi.svg',
    brandOperatorAlt: 'MesServicesCyber',
    brandService: 'MesServicesCyber',
    hasBrandTagline: true,
    brandTagline: 'Innovation ANSSI',
  };

  // Le plugin Vite convertit les slots du UI Kit en snippets dans les deux builds.
  type SnippetsEntete = Record<
    'beforenavbarbuttons' | 'headerbadge' | 'beforetoolslinks' | 'toolLinksSlot' | 'modalToolLinks' | 'navigation',
    Snippet
  >;
  const DsfrHeader = DsfrHeaderUiKit as unknown as Component<ComponentProps<typeof DsfrHeaderUiKit> & SnippetsEntete>;

  const { sansMenu = false, utilisateurConnecté = false }: { sansMenu?: boolean; utilisateurConnecté?: boolean } =
    $props();

  const afficheNavigation = $derived($profilChargé ? !$profilStore : !utilisateurConnecté);
</script>

<DsfrSkipLink
  items={[
    { label: 'Contenu', href: '#contenu' },
    { label: 'Pied de page', href: '#pied' },
  ]}
/>
{#if sansMenu}
  <DsfrHeaderUiKit {...marque} />
{:else}
  <DsfrHeader
    {...marque}
    hasToolLinks
    menuId="menu-burger-mobile"
    menuModalId="menu-principal-mobile"
    hasNavigation={afficheNavigation}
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
        <SuiteCyber sourceUtm="MesServicesCyber" />
      </div>
    {/snippet}
    {#snippet beforenavbarbuttons()}
      <div>
        <SuiteCyber sourceUtm="MesServicesCyber" />
      </div>
    {/snippet}
    {#snippet navigation()}
      {#if afficheNavigation}
        <div id="navigation">
          <Navigation />
        </div>
      {/if}
    {/snippet}
  </DsfrHeader>
{/if}

<style lang="scss">
  .acces-rapides {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  :global {
    body:has(.suite-cyber > .navigation button[aria-expanded='true']) {
      #entete-site {
        position: relative;
        z-index: var(--suite-cyber-z-index, 1000);
      }

      @media (max-width: 992px) {
        overflow: hidden;
      }
    }

    #entete-site {
      .suite-cyber .fr-link {
        --underline-img: linear-gradient(0deg, currentColor, currentColor);
      }

      .fr-header__operator img {
        height: 4rem;
      }
    }
  }
</style>
