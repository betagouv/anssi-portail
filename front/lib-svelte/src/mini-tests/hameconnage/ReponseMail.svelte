<script lang="ts">
  import type { Component } from 'svelte';

  import Badge from '@ui/Badge.svelte';
  import Tag from '@ui/Tag.svelte';

  import { mailOuvert } from './hameconnage.store';

  const contenusDeRéponse = import.meta.glob<Component | undefined>('./reponses-mail/ReponseMail*.svelte', {
    eager: true,
    import: 'default',
  });

  const ContenuDeRéponse = $derived.by(() => {
    const id = $mailOuvert?.id.replaceAll('.', '');
    return contenusDeRéponse[`./reponses-mail/ReponseMail${id}.svelte`];
  });

  const bonneRéponse = $derived($mailOuvert?.réponseUtilisateur === 'bonne');
</script>

<div class="reponse-mail">
  <div class="entete">
    <Badge
      statut={bonneRéponse ? 'success' : 'error'}
      libellé={bonneRéponse ? 'Bonne réponse' : 'Mauvaise réponse'}
      taille="md"
    />
    {#if bonneRéponse}
      <Tag libellé="+ 1 pt" />
    {/if}
  </div>

  {#if ContenuDeRéponse}
    <ContenuDeRéponse />
  {/if}
</div>

<style lang="scss">
  @use '../../../../assets/styles/responsive' as *;

  .reponse-mail {
    background-color: var(--background-default-grey);
    border-radius: 0.5rem;
    box-shadow: 0 2px 6px 0 rgba(0, 0, 18, 0.16);
    color: var(--text-default-grey);
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    padding: 2rem;
    margin-bottom: 1rem;

    @include a-partir-de(lg) {
      margin-bottom: 6rem;
    }

    .entete {
      align-items: center;
      display: flex;
      justify-content: space-between;
    }
  }
</style>
