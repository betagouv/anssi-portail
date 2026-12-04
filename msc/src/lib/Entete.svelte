<script lang="ts">
  import { DsfrHeader, DsfrSkipLink } from '@lab-anssi/ui-kit';

  import BadgeAgentAnssi from '$lib/badge-agent-anssi/BadgeAgentAnssi.svelte';
  import ZoneIdentification from '$lib/identification/ZoneIdentification.svelte';
  import LienObservatoire from '$lib/navigation/LienObservatoire.svelte';
  import Navigation from '$lib/navigation/Navigation.svelte';

  let {
    chemin,
    observatoireActivé,
    sansNavigation = false,
    sansMenu = false,
  }: { chemin: string; observatoireActivé: boolean; sansNavigation?: boolean; sansMenu?: boolean } = $props();
</script>

<DsfrSkipLink
  items={[
    { label: 'Contenu', href: '#contenu' },
    { label: 'Pied de page', href: '#pied' },
  ]}
/>
{#snippet headerbadge()}
  <span>
    {#if !sansMenu}<BadgeAgentAnssi />{/if}
  </span>
{/snippet}
{#snippet toolLinksSlot()}
  <div>
    {#if !sansMenu}<ZoneIdentification />{/if}
  </div>
{/snippet}
{#snippet modalToolLinks()}
  <div>
    {#if !sansMenu && observatoireActivé}<LienObservatoire />{/if}
    {#if !sansMenu}<ZoneIdentification />{/if}
  </div>
{/snippet}
{#snippet beforetoolslinks()}
  <div class="acces-rapides">
    {#if !sansMenu && observatoireActivé}<LienObservatoire />{/if}
    {#if !sansMenu}<lab-anssi-bouton-suite-cyber-navigation sourceutm="MesServicesCyber"
      ></lab-anssi-bouton-suite-cyber-navigation>{/if}
  </div>
{/snippet}
{#snippet beforenavbarbuttons()}
  <div>
    {#if !sansMenu}<lab-anssi-bouton-suite-cyber-navigation sourceutm="MesServicesCyber"
      ></lab-anssi-bouton-suite-cyber-navigation>{/if}
  </div>
{/snippet}
{#snippet navigation()}
  <div id="navigation">
    {#if !sansNavigation}<Navigation cheminRelatif={chemin} />{/if}
  </div>
{/snippet}

<DsfrHeader
  id="haut-de-page"
  brandLogoTitle="République<br>Française"
  brandLinkHref="/"
  brandLinkTitle="Retour à l'accueil du site MesServicesCyber - République Française"
  hasBrandOperator
  brandOperatorSrc="/assets/images/logo-anssi.svg"
  brandOperatorAlt="MesServicesCyber"
  brandService="MesServicesCyber"
  hasBrandTagline
  brandTagline="Innovation ANSSI"
  hasToolLinks={!sansMenu}
  menuId="menu-burger-mobile"
  hasNavigation={!sansNavigation}
  navigationId="menu-principal"
  {...{ headerbadge, toolLinksSlot, modalToolLinks, beforetoolslinks, beforenavbarbuttons, navigation }}
/>

<style>
  .acces-rapides {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  :global(#haut-de-page .fr-header__operator img) {
    height: 4rem;
  }
</style>
