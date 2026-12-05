<script lang="ts">
  import { DsfrTag } from '@lab-anssi/ui-kit';

  interface Props {
    sections: { ancre: string; titre: string }[];
    sectionActive?: string;
    mode: 'desktop' | 'mobile';
    tags: string[] | undefined;
  }

  let { sections, sectionActive, mode, tags = [] }: Props = $props();
  let detailsElement: HTMLDetailsElement | undefined = $state();

  const fermeSommaire = () => {
    if (detailsElement) {
      detailsElement.open = false;
    }
  };
</script>

{#if mode === 'mobile'}
  <div class="sommaire sommaire-replie">
    <details bind:this={detailsElement}>
      <summary>
        <div class="entete-filtres">
          <img class="menu" src="/assets/images/icone-menu-lateral.svg" width="16" height="16" alt="" />
          <span class="titre-menu">{sections.find((s) => s.ancre === sectionActive)?.titre}</span>
          <img class="chevron" src="/assets/images/icone-chevron-bas.svg" width="16" height="16" alt="" />
        </div>
      </summary>
      <ul>
        {#each sections as { ancre, titre } (ancre)}
          <li class:actif={ancre === sectionActive}>
            <a href={`#${ancre}`} onclick={fermeSommaire}>{titre}</a>
          </li>
        {/each}
      </ul>
    </details>
  </div>
{:else}
  <div class="sommaire sommaire-deplie">
    <ul>
      {#each sections as { ancre, titre } (ancre)}
        <li class:actif={ancre === sectionActive}>
          <a href={`#${ancre}`}>{titre}</a>
        </li>
      {/each}
    </ul>
    <p class="titreTags">tags</p>
    <div class="tags">
      {#each tags as tag (tag)}
        <DsfrTag accent="yellow-tournesol" size="sm" label={tag} />
      {/each}
    </div>
  </div>
{/if}

<style lang="scss">
  @use '../../../styles/responsive' as *;

  .sommaire-replie {
    padding: 0;
    border-top: 1px solid var(--border-default-grey);
    border-bottom: 1px solid var(--border-default-grey);
    background: white;
    position: sticky;
    top: 0;
    z-index: calc(var(--ground) + 751);
    box-sizing: border-box;

    @include a-partir-de(lg) {
      display: none;
    }

    &:has(details[open]) {
      position: fixed;
      top: 0;
      height: 100vh;
      width: 100%;
      overflow: auto;
    }

    details {
      .entete-filtres {
        padding: 12px 16px;
        background: white;
        color: var(--sommaire-actif-couleur);
        font-size: 1rem;
        font-style: normal;
        font-weight: 500;
        line-height: 1.5rem;
      }

      ul {
        list-style-type: none;
        margin: 0;
        padding: 16px;

        li {
          border-bottom: 1px solid var(--border-default-grey);
          padding-top: 12px;
          padding-bottom: 12px;

          a {
            text-decoration: none;
            padding-left: 14px;
            display: inline-block;
            border-bottom: none;
            font-size: 1rem;
            font-weight: 700;
            line-height: 1.5rem;
          }
        }
      }

      &[open] {
        summary {
          .entete-filtres {
            background: var(--sommaire-mobile-fond);

            :global(.chevron) {
              transform: rotate(180deg);
            }
          }
        }
      }

      summary {
        list-style: none;
        &::marker {
          content: '';
        }

        &::-webkit-details-marker {
          display: none;
        }

        .entete-filtres {
          display: flex;
          align-items: center;
          gap: 8px;
        }
      }

      .titre-menu {
        flex-grow: 1;
      }
    }
  }

  .sommaire-deplie {
    display: none;
    width: 282px;
    flex: 0 0 auto;
    align-self: flex-start;

    @include a-partir-de(lg) {
      display: flex;
      flex-direction: column;
      position: sticky;
      top: 24px;
    }

    ul {
      list-style-type: none;
      padding: 0;
      margin: 0 0 40px;

      li {
        a {
          width: 100%;
          border-bottom: none;
          text-decoration: none;
          padding: 12px 8px;
          display: inline-block;
          font-size: 1rem;
          font-style: normal;
          font-weight: 700;
          line-height: 1.5rem;

          &:hover {
            background: rgb(0, 0, 0, 4%);
          }

          &:active {
            background: rgb(0, 0, 0, 8%);
          }
        }
      }
    }

    .titreTags {
      color: var(--gris-aide-saisie);
      text-transform: uppercase;
      margin-top: 0;
      margin-bottom: 16px;
      font-size: 0.875rem;
      line-height: 1.5rem;
    }

    .tags {
      display: flex;
      align-items: flex-start;
      align-content: flex-start;
      align-self: stretch;
      flex-wrap: wrap;
      gap: 8px;
    }
  }

  .sommaire ul li {
    a {
      border-left: 2px solid transparent;
    }

    &.actif a {
      color: var(--sommaire-actif-couleur);
      border-left-color: var(--sommaire-actif-indicateur-couleur);
    }
  }
</style>
