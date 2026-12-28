<script lang="ts">
  import type { CibleChamp } from '../document/ciblesChamps';
  import type { BlocPssi, Segment } from '../document/document.types';
  import ChampACompleter from './ChampACompleter.svelte';

  type Props = {
    bloc: BlocPssi;
    /** Partie du bloc à afficher (éléments d'une liste, lignes d'un tableau) ; tout le bloc si absent. */
    plage?: { début: number; fin: number };
    surChampÀCompléter: (cible: CibleChamp) => void;
  };

  const { bloc, plage, surChampÀCompléter }: Props = $props();

  const partie = <T,>(éléments: T[]): T[] => (plage ? éléments.slice(plage.début, plage.fin) : éléments);
</script>

{#snippet segments(liste: Segment[])}
  {#each liste as segment, index (index)}
    {#if segment.type === 'texte'}{segment.texte}{:else if segment.type === 'gras'}<strong>
        {segment.texte}
      </strong>{:else if segment.type === 'saut'}<br />{:else}<ChampACompleter
        libellé={segment.libellé}
        surClic={() => surChampÀCompléter(segment.cible)}
      />{/if}
  {/each}
{/snippet}

{#if bloc.type === 'titre'}
  <svelte:element this={`h${bloc.niveau}`} data-ancre={bloc.ancre}>{@render segments(bloc.segments)}</svelte:element>
{:else if bloc.type === 'paragraphe'}
  <p class={{ meta: bloc.variante === 'meta' }}>{@render segments(bloc.segments)}</p>
{:else if bloc.type === 'liste'}
  <ul>
    {#each partie(bloc.éléments) as élément, index (index)}
      <li>{@render segments(élément)}</li>
    {/each}
  </ul>
{:else if bloc.type === 'tableau'}
  <table class={{ cartouche: bloc.variante === 'cartouche' }}>
    <thead>
      <tr>
        {#each bloc.colonnes as colonne (colonne)}
          <th scope="col">{colonne}</th>
        {/each}
      </tr>
    </thead>
    <tbody>
      {#each partie(bloc.lignes) as ligne, indexLigne (indexLigne)}
        <tr>
          {#each ligne as cellule, indexCellule (indexCellule)}
            <td>{@render segments(cellule)}</td>
          {/each}
        </tr>
      {/each}
    </tbody>
  </table>
{:else}
  <div class="signature">
    <div>{@render segments(bloc.lieuEtDate)}</div>
    <div>{@render segments(bloc.signataire)}</div>
  </div>
{/if}

<style lang="scss">
  @mixin police-papier($taille: 1rem) {
    font:
      #{$taille}/ 1.3 Arial,
      sans-serif;
  }

  h1 {
    @include police-papier(1.6667rem);
    color: var(--text-title-blue-france);
    font-weight: bold;
    line-height: 1.2;
    margin: 0 0 0.3125rem;
  }

  h2 {
    @include police-papier(1.1667rem);
    color: var(--text-title-blue-france);
    font-weight: bold;
    margin: 1.625rem 0 0.5rem;
  }

  h3 {
    @include police-papier(0.9583rem);
    font-weight: bold;
    margin: 1rem 0 0.3125rem;
  }

  p {
    @include police-papier;
    margin: 0 0 0.5625rem;

    &.meta {
      font-size: 0.9167rem;
      margin-bottom: 1.5rem;
    }
  }

  ul {
    margin: 0 0 0.5625rem;
    padding-left: 1.875rem;
  }

  li {
    @include police-papier;
    margin-bottom: 0.25rem;
  }

  table {
    @include police-papier(0.875rem);
    border-collapse: collapse;
    border-spacing: 0;
    margin: 0.3125rem 0 0.75rem;
    table-layout: fixed;
    width: 100%;
  }

  th,
  td {
    border: 0.0625rem solid var(--border-default-grey);
    line-height: 1.2;
    overflow-wrap: anywhere;
    padding: 0.3125rem 0.4375rem;
    text-align: left;
    vertical-align: top;
  }

  th {
    background: var(--background-alt-grey);
  }

  .cartouche th {
    background: var(--background-action-high-blue-france);
    color: var(--text-inverted-blue-france);

    &:nth-child(1) {
      width: 9%;
    }

    &:nth-child(2) {
      width: 11%;
    }

    &:nth-child(3) {
      width: 24%;
    }
  }

  .signature {
    @include police-papier;
    display: grid;
    gap: 1rem;
    grid-template-columns: 1fr 1fr;
    margin-top: 2.5rem;

    div {
      border-top: 0.0625rem solid var(--border-default-grey);
      padding-top: 0.5rem;
    }
  }
</style>
