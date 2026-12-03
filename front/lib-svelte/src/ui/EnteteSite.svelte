<script lang="ts">
  import { DsfrHeader as DsfrHeaderUiKit } from '@lab-anssi/ui-kit';
  import type { Component, ComponentProps, Snippet } from 'svelte';

  import { observatoireActivé } from '@plateforme/environnement';
  import BadgeAgentAnssi from '@badge-agent-anssi/BadgeAgentAnssi.svelte';
  import ZoneIdentification from '@identification/ZoneIdentification.svelte';
  import LienObservatoire from '@navigation/LienObservatoire.svelte';
  import Navigation from '@navigation/Navigation.svelte';

  // Les types de l'ui kit déclarent des slots, que le build client passe tels quels et que le build serveur
  // (plugin `retireCustomElementUiKit`) convertit en snippets. Le slot `toolLinks` porte le même nom qu'une prop
  // (la liste de liens) : côté client on passe donc `toolLinks`, côté serveur `toolLinksSlot`.
  type PropsUiKit = ComponentProps<typeof DsfrHeaderUiKit>;
  type SnippetsEntete = Partial<
    Record<
      | 'beforenavbarbuttons'
      | 'headerbadge'
      | 'beforetoolslinks'
      | 'toolLinksSlot'
      | 'translate'
      | 'searchbar'
      | 'modalToolLinks'
      | 'aftermodaltoollinks'
      | 'navigation',
      Snippet
    >
  > & { toolLinks?: PropsUiKit['toolLinks'] | Snippet };
  const DsfrHeader = DsfrHeaderUiKit as unknown as Component<Omit<PropsUiKit, 'toolLinks'> & SnippetsEntete>;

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
  hasNavigation={!sansNavigation}
  navigationId="menu-principal"
>
  {#snippet headerbadge()}
    <BadgeAgentAnssi />
  {/snippet}
  {#snippet toolLinks()}
    <ZoneIdentification />
  {/snippet}
  {#snippet toolLinksSlot()}
    <ZoneIdentification />
  {/snippet}
  {#snippet modalToolLinks()}
    {#if observatoireActivé}
      <LienObservatoire />
    {/if}
    <ZoneIdentification />
  {/snippet}
  {#snippet beforetoolslinks()}
    <div class="acces-rapides">
      {#if observatoireActivé}
        <LienObservatoire />
      {/if}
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
