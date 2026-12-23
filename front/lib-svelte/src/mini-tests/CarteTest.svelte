<script lang="ts">
  import { type Snippet } from 'svelte';

  import { estServeur } from '@plateforme/environnement';
  import Badge from '@ui/Badge.svelte';
  import type { CouleurDeBadge } from '@ui/badge.type';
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

<div class="carte">
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <dsfr-card
    bind:this={carte}
    actionMarkup="a"
    data-cible={cible}
    data-source="MiniTest"
    enlarge
    hasDescription={false}
    {href}
    markup="h2"
    size="md"
    title={titre}
    onmouseenter={() => (survol = true)}
    onmouseleave={() => (survol = false)}
    has-header-badge={libelléDuBadge}
    hasDetailEnd={estimationEnMinutes}
  >
    <div slot="headerbadges">
      <Badge accent={accentDuBadge} libellé={`🔥 ${libelléDuBadge}`} taille="md" />
    </div>
    <div slot="image" class="image">
      {@render image(survol)}
    </div>
    <div slot="seo">
      <h2>
        <a {href}>{titre}</a>
      </h2>
    </div>
    <div slot="contentend" class="estimation texte-mention-xs">
      <Icone nom="timer-line" taille="sm" />
      <p>{estimationEnMinutes} minutes</p>
    </div>
  </dsfr-card>
  {#if !estServeur}
    <Reactions
      {réactions}
      clé="réaction:mini-test:{cible}"
      {cible}
      urlDeBase="/api/reactions-mini-tests"
      variant="tertiaire-sans-bordure"
    />
  {/if}
</div>

<style lang="scss">
  .carte {
    border: 1px solid var(--border-default-grey);
    display: grid;
    grid-template-rows: 1fr auto;

    dsfr-card {
      margin: -1px;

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
  }
</style>
