<script lang="ts">
  import type { ItemCyber } from '../Catalogue.types';

  type Props = { ancreActive: string; replié?: boolean; sources?: ItemCyber['sources'] };

  const { ancreActive, replié = false, sources = [] }: Props = $props();
  let ouvert = $state(false);

  const sections = [
    { ancre: '#explication', titre: "De quoi s'agit-il\u202f?" },
    { ancre: '#cible', titre: 'Qui peut utiliser ce service\u202f?' },
  ];
  const sectionActive = $derived(sections.find((section) => section.ancre === ancreActive) ?? sections[0]);
</script>

{#snippet liens()}
  <ul>
    {#each sections as section (section.ancre)}
      <li class:actif={section === sectionActive}>
        <a
          href={section.ancre}
          aria-current={section === sectionActive ? 'location' : undefined}
          onclick={() => (ouvert = false)}
        >
          {section.titre}
        </a>
      </li>
    {/each}
  </ul>
{/snippet}

{#if replié}
  <div class="sommaire sommaire-replie">
    <details bind:open={ouvert}>
      <summary>
        <div class="entete-filtres">
          <img class="menu" src="/assets/images/icone-menu-lateral.svg" width="16" height="16" alt="" />
          <span class="titre-menu">{sectionActive.titre}</span>
          <img class="chevron" src="/assets/images/icone-chevron-bas.svg" width="16" height="16" alt="" />
        </div>
      </summary>

      {@render liens()}
    </details>
  </div>
{:else}
  <div class="sommaire sommaire-deplie">
    {@render liens()}
    <span>TAGS</span>
    <div class="labels">
      {#each sources as source (source)}
        <span>{source}</span>
      {/each}
    </div>
  </div>
{/if}

<style lang="scss">
  @use '../../../../assets/styles/responsive' as *;

  .sommaire {
    ul {
      list-style-type: none;
      padding: 0;

      li {
        padding-block: 12px;
      }

      a {
        display: inline-block;
        color: var(--noir);
        text-decoration: none;
        border-bottom: none;
      }

      li.actif a {
        border-left: 2px solid var(--sommaire-actif-indicateur-couleur);
      }
    }
  }

  .sommaire-replie {
    z-index: calc(var(--ground) + 751);

    li {
      border-bottom: 1px solid var(--border-default-grey);

      &.actif {
        background: #fff7db;

        a {
          padding-left: 14px;
        }
      }

      a {
        padding-left: 16px;
      }
    }
  }

  .sommaire-deplie {
    display: none;
    width: 300px;
    flex: 0 0 auto;
    align-self: flex-start;

    @include a-partir-de(lg) {
      display: flex;
      flex-direction: column;
      position: sticky;
      top: 0;
    }

    ul {
      margin: 0 0 40px;

      li.actif {
        font-weight: bold;

        a {
          padding-left: 6px;
        }
      }

      a {
        padding-left: 8px;
      }
    }

    span {
      margin-bottom: 16px;
      font-size: 0.85rem;
      line-height: 1.5rem;
    }
  }

  .labels {
    display: flex;
    gap: 8px;
    align-items: center;
    flex-wrap: wrap;
    margin-top: auto;

    span {
      border-radius: 12px;
      background: #f4f4f4;
      padding: 2px 8px;
      font-weight: normal;
    }
  }
</style>
