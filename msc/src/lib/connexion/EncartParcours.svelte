<script lang="ts">
  import type { Snippet } from 'svelte';

  import BadgeOrganisationsAccompagnées from '$lib/demande-aide-mon-aide-cyber/BadgeOrganisationsAccompagnees.svelte';

  interface Props {
    variante: 'cyberdepart' | 'complet';
    titre: string;
    visuel: Snippet;
    avantages: string[];
  }

  let { variante, titre, visuel, avantages }: Props = $props();
</script>

<div class="encart {variante}">
  <BadgeOrganisationsAccompagnées />
  <h2>{titre}</h2>
  {@render visuel()}
  <div class="avantages">
    {#each avantages as avantage (avantage)}
      <p>{avantage}</p>
    {/each}
  </div>
</div>

<style lang="scss">
  .encart {
    padding: 2.5rem;
    border-radius: 0.5rem;
    background: {
      repeat: no-repeat;
      size: cover;
    }

    &.cyberdepart {
      background: {
        image: url('/assets/images/motif-fond-rose-carre.svg');
        color: var(--artwork-motif-pink-macaron);
      }
    }

    &.complet {
      background: {
        image: url('/assets/images/motif-fond-jaune-carre.svg');
        color: var(--background-alt-yellow-moutarde);
      }
    }

    h2 {
      margin-top: 0.75rem;
      margin-bottom: 2rem;
      color: var(--text-title-blue-france);
    }

    .avantages {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      padding-bottom: 0.5rem;

      p {
        margin: 0;
      }
    }
  }
</style>
