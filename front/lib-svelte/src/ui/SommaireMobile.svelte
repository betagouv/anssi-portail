<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    titre: string;
    idTitre?: string;
    accentué?: boolean;
    ouvert?: boolean;
    children: Snippet;
  }

  let { titre, idTitre, accentué = false, ouvert = $bindable(false), children }: Props = $props();
</script>

<div class={['sommaire sommaire-replie', { accentue: accentué }]}>
  <details bind:open={ouvert}>
    <summary>
      <img src="/assets/images/icone-menu-lateral.svg" width="16" height="16" alt="" />
      <span id={idTitre}>{titre}</span>
      <img class="chevron" src="/assets/images/icone-chevron-bas.svg" width="16" height="16" alt="" />
    </summary>
    {@render children()}
  </details>
</div>

<style lang="scss">
  @use '../../../assets/styles/sommaire-mobile' as *;

  .sommaire-replie {
    @include sommaire-mobile;
    z-index: calc(var(--ground) + 751);
  }

  summary {
    display: flex;
    list-style: none;
    align-items: center;
    gap: 8px;

    &::-webkit-details-marker {
      display: none;
    }
  }

  span {
    flex-grow: 1;
  }

  details[open] .chevron {
    transform: rotate(180deg);
  }

  .accentue {
    padding: 0;

    summary {
      padding: 12px 16px;
      color: var(--sommaire-actif-couleur);
      font-size: 1rem;
      font-weight: 500;
      line-height: 1.5rem;
    }

    details[open] summary {
      background: var(--sommaire-mobile-fond);
    }
  }
</style>
