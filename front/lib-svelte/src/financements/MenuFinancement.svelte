<script lang="ts">
  import SommaireMobile from '@ui/SommaireMobile.svelte';

  interface Props {
    dictionnaireAncreLibelle: Record<string, string>;
    mode: 'desktop' | 'mobile';
    tags: string[] | undefined;
  }

  let { dictionnaireAncreLibelle, mode, tags = [] }: Props = $props();
  let ouvert = $state(false);
</script>

{#if mode === 'mobile'}
  <SommaireMobile titre="Objectifs" idTitre="section-active" accentué bind:ouvert>
    <ul class="liens-mobile">
      {#each Object.entries(dictionnaireAncreLibelle) as [ancre, libelle] (ancre)}
        <li>
          <a href={`#${ancre}`} onclick={() => (ouvert = false)}>{libelle}</a>
        </li>
      {/each}
    </ul>
  </SommaireMobile>
{:else}
  <div class="sommaire sommaire-deplie">
    <ul>
      {#each Object.entries(dictionnaireAncreLibelle) as [ancre, libelle] (ancre)}
        <li>
          <a href={`#${ancre}`}>{libelle}</a>
        </li>
      {/each}
    </ul>
    <p class="titreTags">tags</p>
    <div class="tags">
      {#each tags as tag (tag)}
        <dsfr-tag type="accent" accent="yellow-tournesol" size="sm" label={tag}>
          <span slot="seo">{tag}</span>
        </dsfr-tag>
      {/each}
    </div>
  </div>
{/if}

<style lang="scss">
  @use '../../../assets/styles/responsive' as *;

  ul {
    list-style-type: none;
    margin: 0;
    padding: 0;
  }

  a {
    text-decoration: none;
    display: inline-block;
    border-bottom: none;
    border-left: 2px solid transparent;
    font-size: 1rem;
    font-weight: 700;
    line-height: 1.5rem;
  }

  li:global(.actif) a {
    color: var(--sommaire-actif-couleur);
    border-left-color: var(--sommaire-actif-indicateur-couleur);
  }

  .liens-mobile {
    padding: 16px;

    li {
      border-bottom: 1px solid var(--border-default-grey);
      padding-block: 12px;
    }

    a {
      padding-left: 14px;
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
      margin-bottom: 40px;
    }

    a {
      width: 100%;
      padding: 12px 8px;

      &:hover {
        background: rgb(0, 0, 0, 4%);
      }

      &:active {
        background: rgb(0, 0, 0, 8%);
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
</style>
