<script lang="ts">
  import { DsfrCard } from '@lab-anssi/ui-kit';
  import { type Snippet } from 'svelte';

  import Badge from '$lib/ui/Badge.svelte';
  import type { CouleurDeBadge } from '$lib/ui/badge.type';
  import Reactions from '$lib/ui/Reactions.svelte';

  type Props = {
    couleur: 'green-bourgeon' | 'pink-macaron' | 'blue-ecume' | 'purple-glycine';
    cible: string;
    image: Snippet<[boolean]>;
    titre: string;
    href: string;
    réactions: Record<string, number>;
    badge: { libellé: string | undefined; accent: CouleurDeBadge };
    estimationEnMinutes?: number;
  };
  let { couleur, cible, image, titre, href, réactions, badge, estimationEnMinutes }: Props = $props();

  const { libellé: libelléDuBadge, accent: accentDuBadge } = $derived(badge);

  let survol = $state(false);
</script>

<div class="carte">
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    class={['fond', couleur]}
    data-cible={cible}
    data-source="MiniTest"
    onmouseenter={() => (survol = true)}
    onmouseleave={() => (survol = false)}
  >
    <DsfrCard
      actionMarkup="a"
      enlarge
      hasDescription={false}
      {href}
      markup="h3"
      size="md"
      title={titre}
      hasHeaderBadge={!!libelléDuBadge}
      hasDetailEnd={!!estimationEnMinutes}
    >
      <div slot="headerbadges">
        {#if libelléDuBadge}<Badge accent={accentDuBadge} libellé={`🔥 ${libelléDuBadge}`} taille="md" />{/if}
      </div>
      <div slot="image" class="image">
        {@render image(survol)}
      </div>
      <div slot="contentend" class="estimation texte-mention-xs">
        <lab-anssi-icone nom="timer-line" taille="sm"></lab-anssi-icone>
        <p>{estimationEnMinutes} minutes</p>
      </div>
    </DsfrCard>
  </div>
  <Reactions
    {réactions}
    clé="réaction:mini-test:{cible}"
    {cible}
    urlDeBase="/api/reactions-mini-tests"
    variant="tertiaire-sans-bordure"
  />
</div>

<style lang="scss">
  .carte {
    border: 1px solid var(--border-default-grey);
    display: grid;
    grid-template-rows: 1fr auto;

    .fond {
      @each $couleur in green-bourgeon, pink-macaron, blue-ecume, purple-glycine {
        &.#{$couleur} {
          --background-default-grey: var(--background-alt-#{$couleur});
          --background-default-grey-hover: var(--background-alt-#{$couleur}-hover);
          --background-default-grey-active: var(--background-alt-#{$couleur}-active);
        }
      }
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
