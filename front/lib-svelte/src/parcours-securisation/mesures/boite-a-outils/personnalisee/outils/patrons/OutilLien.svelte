<script lang="ts">
  import DsfrBadge from '@lab-anssi/ui-kit/dsfr/DsfrBadge.svelte';
  import DsfrCard from '@lab-anssi/ui-kit/dsfr/DsfrCard.svelte';

  import type { CouleurDeBadge } from '@ui/badge.type';
  import RetourUtilisateurSurContenu from '@ui/RetourUtilisateurSurContenu.svelte';

  import IllustrationOutil from './IllustrationOutil.svelte';

  type Props = {
    couleurBadge: CouleurDeBadge;
    description?: string;
    href: string;
    identifiantRetour?: string;
    illustration?: string;
    labelBadge: string;
    nomIcone: string;
    nouvelOnglet?: boolean;
    titre: string;
    vertical?: boolean;
  };
  const {
    couleurBadge,
    description,
    href,
    identifiantRetour,
    illustration,
    labelBadge,
    nomIcone,
    nouvelOnglet = true,
    titre,
    vertical = false,
  }: Props = $props();
  const src = $derived(illustration ?? `/assets/images/parcours-securisation/outils/${nomIcone}-logo.svg`);
</script>

<div class="outil">
  <DsfrCard
    blank={nouvelOnglet}
    {description}
    enlarge
    hasDescription={Boolean(description)}
    hasHeaderBadge
    {href}
    horizontal={!vertical}
    size="sm"
    title={titre}
  >
    <div slot="headerbadges" class="fr-badges-group">
      <DsfrBadge label={labelBadge} type="accent" accent={couleurBadge} size="sm"></DsfrBadge>
    </div>
    <div slot="image" class="image-outil">
      <IllustrationOutil illustration={src} />
    </div>
  </DsfrCard>
  {#if identifiantRetour}
    <RetourUtilisateurSurContenu identifiantCible={identifiantRetour} typeDeRetour="outil" mode="carte">
      <b>Cet outil vous a-t-il aidé&#8239;?</b>
    </RetourUtilisateurSurContenu>
  {/if}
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
