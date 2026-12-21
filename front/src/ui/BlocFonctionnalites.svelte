<script lang="ts">
  import BlocFonctionnalitesUiKit from '@lab-anssi/ui-kit/composants/BlocFonctionnalites.svelte';
  import type { Snippet } from 'svelte';

  import type { CouleurIllustrativeDsfr } from './couleurDsfr.type';

  type Fonctionnalité = {
    titre: string;
    description: string;
    illustration: Snippet;
    badge?: { libellé: string; accent: CouleurIllustrativeDsfr };
  };

  type Props = {
    titre: string;
    description: string;
    fonctionnalités: Fonctionnalité[];
    orientation?: 'gauche' | 'droite';
    tags: Snippet;
    cta: Snippet;
  };

  const { titre, description, fonctionnalités, orientation = 'droite', tags, cta }: Props = $props();

  const éléments = $derived(
    fonctionnalités.map(({ titre, description, illustration, badge }) => ({
      titre,
      description,
      mediaSnippet: illustration,
      badge: badge && { label: badge.libellé, accent: badge.accent, type: 'accent' as const, size: 'sm' as const },
    }))
  );
</script>

<BlocFonctionnalitesUiKit
  --largeur-max-illustration="486px"
  {titre}
  {description}
  fonctionnalites={éléments}
  orientationMedia={orientation}
  hautenteteSnippet={tags}
  ctaSnippet={cta}
  cliquable
  avecCTA
  activeDefilement
/>
