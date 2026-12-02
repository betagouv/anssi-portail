<script lang="ts">
  import BadgeOrganisationsAccompagnées from '@demande-aide-mon-aide-cyber/BadgeOrganisationsAccompagnées.svelte';
</script>

<div class="encart">
  <BadgeOrganisationsAccompagnées />
  <h2>Engagez votre organisation dans une démarche cyber complète</h2>
  <img
    loading="lazy"
    src="/assets/images/connexion/animation/parcours-complet.avif"
    alt="Personne commençant son parcours complet"
  />
  <div class="avantages">
    <p>⚡️ Un programme complet</p>
    <p>💡 Basé sur le Référentiel Cyber France (ReCyF)</p>
    <p>⚙️ Pratico-pratique&nbsp;: des outils pour vous aider</p>
    <p>✅ Suivez votre progression</p>
  </div>
</div>

<style lang="scss">
  .encart {
    padding: 2.5rem;
    border-radius: 0.5rem;
    background: {
      image: url('/assets/images/motif-fond-jaune-carre.svg');
      repeat: no-repeat;
      size: cover;
      color: var(--background-alt-yellow-moutarde);
    }

    h2 {
      margin-top: 0.75rem;
      margin-bottom: 2rem;
      color: var(--text-title-blue-france);
    }

    img {
      width: 100%;
    }

    .avantages {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      padding-bottom: 0.5rem;

      p {
        margin: 0;
      }
    }
  }
</style>
