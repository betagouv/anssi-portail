<script lang="ts">
  import { onMount, type Snippet } from 'svelte';

  import BlocFonctionnalites from '@ui/BlocFonctionnalites.svelte';
  import Lien from '@ui/Lien.svelte';

  import IllustrationModules from './animation/IllustrationModules.svelte';
  import IllustrationProgression from './animation/IllustrationProgression.svelte';
  import IllustrationRecyf from './animation/IllustrationRecyf.svelte';

  interface Props {
    titre: string;
    description: string;
    orientation?: 'gauche' | 'droite';
    tags: Snippet;
  }

  let { titre, description, tags, orientation = 'gauche' }: Props = $props();

  let pageSource = $state('');

  onMount(() => {
    pageSource = `${window.location.pathname}-encart-promotion-parcours-complet`;
  });

  const fonctionnalités = [
    {
      titre: 'Un programme complet',
      description:
        "Protégez-vous contre les 5 risques cyber les plus courants : perte de maîtrise, exposition, failles exploitées, usurpation d'identité, crise subie.",
      illustration: modules,
    },
    {
      titre: 'Basé sur ReCyF',
      description:
        "Simplifiée et accompagnée d'explications pédagogiques, chaque mesure prend racine dans le Référentiel Cyber France (ReCyF).",
      illustration: recyf,
    },
    {
      titre: 'Suivez votre progression',
      description:
        'Avancez à votre rythme, module par module. Visualisez votre progression à tout moment et partagez vos résultats avec votre direction ou votre prestataire.',
      illustration: progression,
    },
  ];
</script>

{#snippet modules()}
  <IllustrationModules />
{/snippet}

{#snippet recyf()}
  <IllustrationRecyf />
{/snippet}

{#snippet progression()}
  <IllustrationProgression />
{/snippet}

<div class="dsfr-container">
  <BlocFonctionnalites {titre} {description} {fonctionnalités} {tags} {orientation}>
    {#snippet cta()}
      <Lien
        apparence="bouton"
        href={`/parcours-complet?pageSource=${pageSource}`}
        libelle="Rejoindre le programme complet"
        taille="lg"
        type="primaire"
      />
    {/snippet}
  </BlocFonctionnalites>
</div>
