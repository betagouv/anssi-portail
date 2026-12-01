<script lang="ts">
  import IllustrationAnimee from '@accueil/animation/IllustrationAnimee.svelte';
  import BadgeOrganisationsAccompagnées from '@demande-aide-mon-aide-cyber/BadgeOrganisationsAccompagnées.svelte';

  import IllustrationAnimeeCyberdepart from './animation/IllustrationAnimeeCyberdepart.svelte';
</script>

<div class="encart">
  <BadgeOrganisationsAccompagnées />
  <h2>Votre cybersécurité<br />décolle en 12 mesures&#8239;!</h2>
  <IllustrationAnimee
    scènes={[IllustrationAnimeeCyberdepart]}
    étiquette="Une carte confirme la vérification de votre organisation, puis un tracé mène à l'icône de départ."
  />
  <div class="avantages">
    <p>⚡️ Rapides à mettre en place</p>
    <p>💡 Pédagogique&nbsp;: on vulgarise la cyber pour vous</p>
    <p>⚙️ Pratico-pratique&nbsp;: des outils pour vous aider</p>
    <p>✅ Validez votre Cyberdépart</p>
  </div>
</div>

<style lang="scss">
  .encart {
    padding: 2.5rem;
    border-radius: 0.5rem;
    background: {
      image: url('/assets/images/motif-fond-rose-carre.svg');
      repeat: no-repeat;
      size: cover;
      color: var(--artwork-motif-pink-macaron);
    }

    h2 {
      margin-top: 0.75rem;
      margin-bottom: 2rem;
      color: var(--text-title-blue-france);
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
