<script lang="ts">
  interface Props {
    index: number;
    actif?: boolean;
    libelle: string;
    valeur?: number;
    pourcentage?: number;
    affichePourcentages?: boolean;
  }

  let { index, actif = false, libelle, valeur, pourcentage, affichePourcentages = true }: Props = $props();

  const pourcentageLisible = $derived(pourcentage ? `${Math.round(pourcentage)}%` : '');
</script>

<div
  role="listitem"
  aria-label={`${libelle} ${pourcentageLisible}`}
  class="ligne-legende ligne-legende-{index}"
  class:actif
  class:avec-valeur={valeur || pourcentage}
>
  <span class="libelle">
    {libelle}
  </span>
  {#if valeur || (pourcentage && affichePourcentages)}
    <div>
      {#if valeur}
        <span class="total" aria-hidden="true">{valeur}</span>
      {/if}
      {#if pourcentage && affichePourcentages}
        <span class="pourcentage" aria-hidden="true">{pourcentageLisible}</span>
      {/if}
    </div>
  {/if}
</div>

<style lang="scss">
  .ligne-legende {
    display: grid;
    gap: 10px;
    grid-template-columns: 24px 2fr;
    align-items: center;
    outline-color: var(--border-default-blue-france);

    &.avec-valeur {
      grid-template-columns: 24px 2fr 1fr;
    }

    div {
      text-wrap: nowrap;
    }

    .total {
      font-weight: bold;
    }

    &.actif {
      outline: 2px solid var(--border-default-blue-france);
      outline-offset: 8px;
      border-radius: 2px;
    }

    &:before {
      width: 14px;
      height: 14px;
      border-radius: 7px;
      content: '';
      background-color: var(--couleur-puce);
    }

    &.ligne-legende-0 {
      --couleur-puce: #5c68e5;
    }

    &.ligne-legende-1 {
      --couleur-puce: #82b5f2;
    }

    &.ligne-legende-2 {
      --couleur-puce: #28598f;
    }

    &.ligne-legende-3 {
      --couleur-puce: #30a7ae;
    }

    &.ligne-legende-4 {
      --couleur-puce: #81eef5;
    }
  }
</style>
