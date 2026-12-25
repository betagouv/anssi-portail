<script lang="ts">
  import { onMount, type Snippet } from 'svelte';

  import { afficheBadgeCyberdépart } from '@plateforme/environnement';
  import BlocFonctionnalites from '@ui/BlocFonctionnalites.svelte';
  import Lien from '@ui/Lien.svelte';

  import IllustrationBadge from './animation/IllustrationBadge.svelte';
  import IllustrationMesure from './animation/IllustrationMesure.svelte';
  import IllustrationPedagogique from './animation/IllustrationPedagogique.svelte';
  import IllustrationTuto from './animation/IllustrationTuto.svelte';

  interface Props {
    titre: string;
    description: string;
    tags: Snippet;
    urlBase?: string;
    mode?: 'autonome';
  }

  const fonctionnalités = [
    {
      titre: 'Rapides à mettre en place',
      description: '12 mesures accessibles, souvent réalisables en quelques minutes.',
      illustration: mesures,
    },
    {
      titre: 'Pédagogique',
      description: 'Pas de jargon, on vulgarise la cyber pour vous.',
      illustration: pedagogique,
    },
    {
      titre: 'Pratico-pratique',
      description: 'Des tutos et des outils pour vous aider à faire, concrètement.',
      illustration: pratique,
    },
    {
      titre: afficheBadgeCyberdépart ? 'Décrochez votre badge Cyberdépart' : 'Validez votre Cyberdépart',
      description: "Un premier marqueur d'engagement pour votre sécurité.",
      badge: {
        libellé: 'à la clé',
        accent: 'green-bourgeon' as const,
      },
      illustration: decrochez,
    },
  ];
  let { titre, description, tags, urlBase = '', mode }: Props = $props();
  let pageSource = $state('');

  onMount(() => {
    pageSource = `${mode === 'autonome' ? window.location.origin : ''}${window.location.pathname}-encart-promotion-parcours-basique`;
  });
</script>

{#snippet mesures()}
  <IllustrationMesure />
{/snippet}

{#snippet pedagogique()}
  <IllustrationPedagogique {urlBase} />
{/snippet}

{#snippet pratique()}
  <IllustrationTuto />
{/snippet}

{#snippet decrochez()}
  <IllustrationBadge />
{/snippet}

<div class="dsfr-container">
  <BlocFonctionnalites {titre} {description} {fonctionnalités} {tags}>
    {#snippet cta()}
      <Lien
        apparence="bouton"
        href={`${urlBase}/modules/1?pageSource=${pageSource}`}
        libelle="Se lancer en 12 mesures"
        taille="lg"
        type="primaire"
      />
    {/snippet}
  </BlocFonctionnalites>
</div>
