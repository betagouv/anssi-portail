<script lang="ts">
  let { nombre }: { nombre: number | undefined } = $props();
</script>

<span class="compte">{nombre}</span>

<style>
  .compte {
    margin-left: auto;
    color: var(--text-mention-grey);
    font-size: 0.75rem;
    line-height: 1rem;
  }
</style>
