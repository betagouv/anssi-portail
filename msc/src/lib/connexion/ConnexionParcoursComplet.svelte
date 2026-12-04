<script lang="ts">
  import EncartParcours from './EncartParcours.svelte';

  const avantages = [
    '⚡️ Un programme complet',
    '💡 Basé sur le Référentiel Cyber France (ReCyF)',
    '⚙️ Pratico-pratique : des outils pour vous aider',
    '✅ Suivez votre progression',
  ];
</script>

<EncartParcours variante="complet" {avantages} titre="Engagez votre organisation dans une démarche cyber complète">
  {#snippet visuel()}
    <img
      src="/assets/images/connexion/animation/parcours-complet.avif"
      alt="Personne commençant son parcours complet"
    />
  {/snippet}
</EncartParcours>

<style lang="scss">
  img {
    width: 100%;
  }
</style>
