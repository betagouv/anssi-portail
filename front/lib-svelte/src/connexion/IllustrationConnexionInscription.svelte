<script lang="ts">
  import IllustrationAnimee from '@accueil/animation/IllustrationAnimee.svelte';

  import ConnexionInscription from './animation/ConnexionInscription.svelte';

  const scènes = [ConnexionInscription];
</script>

<div class="illustration">
  <IllustrationAnimee
    {scènes}
    étiquette="Deux collègues consultent MesServicesCyber sur un ordinateur portable. Bon réflexe&nbsp;: garder la maîtrise de son environnement numérique."
  />
</div>

<style lang="scss">
  .illustration {
    border-radius: 0.5rem;
    background: {
      image: url('/assets/images/motif-fond-heros-bleu.avif');
      repeat: no-repeat;
      position: calc(50% + 60px) -41px;
      color: var(--background-flat-blue-france);
    }

    :global(.illustration-animee) {
      max-width: 490px;
      margin: auto;
    }
  }
</style>
