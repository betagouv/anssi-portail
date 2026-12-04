<script lang="ts">
  import { DsfrHeader, DsfrSkipLink } from '@lab-anssi/ui-kit';
  import BadgeAgentAnssi from '$msc/badge-agent-anssi/BadgeAgentAnssi.svelte';
  import ZoneIdentification from '$msc/identification/ZoneIdentification.svelte';
  import LienObservatoire from '$msc/navigation/LienObservatoire.svelte';
  import Navigation from '$msc/navigation/Navigation.svelte';

  let {
    chemin,
    observatoireActivé,
    sansNavigation = false,
  }: { chemin: string; observatoireActivé: boolean; sansNavigation?: boolean } = $props();
</script>

<DsfrSkipLink
  items={[
    { label: 'Contenu', href: '#contenu' },
    { label: 'Pied de page', href: '#pied' },
  ]}
/>
{#snippet headerbadge()}
  <span><BadgeAgentAnssi /></span>
{/snippet}
{#snippet toolLinksSlot()}
  <div><ZoneIdentification /></div>
{/snippet}
{#snippet modalToolLinks()}
  <div>
    {#if observatoireActivé}<LienObservatoire />{/if}
    <ZoneIdentification />
  </div>
{/snippet}
{#snippet beforetoolslinks()}
  <div class="acces-rapides">
    {#if observatoireActivé}<LienObservatoire />{/if}
    <lab-anssi-bouton-suite-cyber-navigation sourceutm="MesServicesCyber"></lab-anssi-bouton-suite-cyber-navigation>
  </div>
{/snippet}
{#snippet beforenavbarbuttons()}
  <div>
    <lab-anssi-bouton-suite-cyber-navigation sourceutm="MesServicesCyber"></lab-anssi-bouton-suite-cyber-navigation>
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
  hasToolLinks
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
