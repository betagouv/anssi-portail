<script lang="ts">
  import Bouton from '@ui/Bouton.svelte';

  type Props = {
    estDernièreÉtape: boolean;
    estPremièreÉtape: boolean;
    surPrécédente: () => void;
    surSuivante: () => void;
    surTéléchargement: () => void;
    téléchargementEnCours?: boolean;
  };

  const {
    estDernièreÉtape,
    estPremièreÉtape,
    surPrécédente,
    surSuivante,
    surTéléchargement,
    téléchargementEnCours = false,
  }: Props = $props();
</script>

<nav class="navigation-etapes" aria-label="Navigation entre les étapes">
  {#if !estPremièreÉtape}
    <Bouton type="secondaire" libelle="Étape précédente" surClic={surPrécédente} />
  {/if}
  {#if estDernièreÉtape}
    <Bouton desactive={téléchargementEnCours} icone="download-line" libelle="Télécharger" surClic={surTéléchargement} />
  {:else}
    <Bouton libelle="Étape suivante" surClic={surSuivante} />
  {/if}
</nav>

<style lang="scss">
  .navigation-etapes {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
  }
</style>
