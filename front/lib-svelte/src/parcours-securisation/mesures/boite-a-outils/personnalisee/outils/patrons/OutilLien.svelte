<script lang="ts">
  import DsfrBadge from '@lab-anssi/ui-kit/dsfr/DsfrBadge.svelte';

  import type { CouleurDeBadge } from '@ui/badge.type';
  import Carte from '@ui/Carte.svelte';

  import IllustrationOutil from './IllustrationOutil.svelte';

  type Props = {
    couleurBadge: CouleurDeBadge;
    description?: string;
    href: string;
    labelBadge: string;
    nomIcone: string;
    titre: string;
    vertical?: boolean;
  };
  const { couleurBadge, description, href, labelBadge, nomIcone, titre, vertical = false }: Props = $props();
  const src = $derived(`/assets/images/parcours-securisation/outils/${nomIcone}-logo.svg`);
</script>

<div class="outil">
  <Carte nouvelOnglet {description} {href} horizontal={!vertical} taille="sm" {titre}>
    {#snippet badgesEnTête()}
      <div class="fr-badges-group">
        <DsfrBadge label={labelBadge} type="accent" accent={couleurBadge} size="sm"></DsfrBadge>
      </div>
    {/snippet}
    {#snippet illustration()}
      <div class="image-outil">
        <IllustrationOutil illustration={src} />
      </div>
    {/snippet}
  </Carte>
</div>

<style lang="scss">
  .image-outil {
    height: 100%;
  }

  .outil {
    display: flex;
    flex-direction: column;
    height: 100%;
  }
</style>
