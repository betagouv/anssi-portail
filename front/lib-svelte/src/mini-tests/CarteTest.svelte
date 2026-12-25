<script lang="ts">
  import { type Snippet } from 'svelte';

  import { estServeur } from '@plateforme/environnement';
  import Badge from '@ui/Badge.svelte';
  import type { CouleurDeBadge } from '@ui/badge.type';
  import Carte from '@ui/Carte.svelte';
  import Icone from '@ui/Icone.svelte';
  import Reactions from '@ui/Reactions.svelte';

  type Props = {
    couleurDeFond: string;
    cible: string;
    image: Snippet<[boolean]>;
    titre: string;
    href: string;
    réactions: Record<string, number>;
    badge: { libellé: string | undefined; accent: CouleurDeBadge };
    estimationEnMinutes?: number;
  };
  let { couleurDeFond, cible, image, titre, href, réactions, badge, estimationEnMinutes }: Props = $props();

  const { libellé: libelléDuBadge, accent: accentDuBadge } = $derived(badge);

  let survol = $state(false);
  let carte: HTMLElement | undefined = $state();
  $effect(() => {
    if (carte) {
      carte.style.setProperty('--background-default-grey', `var(${couleurDeFond})`);
      carte.style.setProperty('--background-default-grey-hover', `var(${couleurDeFond}-hover)`);
      carte.style.setProperty('--background-default-grey-active', `var(${couleurDeFond}-active)`);
    }
  });
</script>

<div class="carte" bind:this={carte}>
  {#snippet badgesEnTête()}
    <Badge accent={accentDuBadge} libellé={`🔥 ${libelléDuBadge}`} taille="md" />
  {/snippet}

  {#snippet complément()}
    <div class="estimation texte-mention-xs">
      <Icone nom="timer-line" taille="sm" />
      <p>{estimationEnMinutes} minutes</p>
    </div>
  {/snippet}

  <Carte
    complément={estimationEnMinutes ? complément : undefined}
    badgesEnTête={libelléDuBadge ? badgesEnTête : undefined}
    {cible}
    source="MiniTest"
    {href}
    niveauTitre="h2"
    {titre}
    surEntrée={() => (survol = true)}
    surSortie={() => (survol = false)}
  >
    {#snippet illustration()}
      <div class="image">
        {@render image(survol)}
      </div>
    {/snippet}
  </Carte>
  {#if !estServeur}
    <div class="réactions">
      <Reactions
        {réactions}
        clé="réaction:mini-test:{cible}"
        {cible}
        urlDeBase="/api/reactions-mini-tests"
        variant="tertiaire-sans-bordure"
      />
    </div>
  {/if}
</div>

<style lang="scss">
  .carte {
    display: grid;
    grid-template-rows: 1fr auto;

    .réactions {
      border: 1px solid var(--border-default-grey);
      border-top: 0;
    }

    .image {
      display: grid;
      place-items: center;
      aspect-ratio: 16/9;
    }

    .estimation {
      display: flex;
      gap: 0.5rem;
      margin: 0;

      p {
        margin: 0;
      }
    }
  }
</style>
