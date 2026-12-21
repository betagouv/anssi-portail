<script lang="ts">
  type Props = {
    libellé: string;
    surClic: () => void;
  };

  const { libellé, surClic }: Props = $props();
</script>

<button type="button" class="a-completer" aria-label={`Compléter\u00a0: ${libellé}`} onclick={surClic}>
  [{libellé}]
</button>

<style lang="scss">
  .a-completer {
    background: var(--background-contrast-warning);
    border: 0;
    border-radius: 0.125rem;
    color: var(--text-default-warning);
    cursor: pointer;
    display: inline;
    font: inherit;
    margin: -0.125rem -0.1875rem;
    min-height: 0;
    overflow-wrap: anywhere;
    padding: 0.125rem 0.1875rem;
    text-align: inherit;
    text-decoration: underline dotted;
    text-underline-offset: 0.1875rem;
    white-space: normal;

    &:hover {
      background: var(--background-contrast-warning-hover);
      text-decoration-style: solid;
    }

    &:focus-visible {
      outline: 0.1875rem solid var(--border-active-blue-france);
      outline-offset: 0.1875rem;
    }
  }
</style>
