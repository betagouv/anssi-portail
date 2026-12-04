<script lang="ts">
  import { récupèreStatistiquesMSC } from '$msc/passerelles/statistiquesMSC';
  import Lien from '$msc/ui/Lien.svelte';
  import { onMount } from 'svelte';

  import IllustrationNonRégulé from './IllustrationNonRegule.svelte';

  let nombreOrganisationsAccompagnées = $state(0);

  onMount(async () => {
    const { démarchesDeSécurisationArrondies } = await récupèreStatistiquesMSC();
    nombreOrganisationsAccompagnées = démarchesDeSécurisationArrondies;
  });
</script>

<div class="contenu">
  <p class="texte-standard-md">
    Quelle que soit votre situation réglementaire, renforcer la cybersécurité de votre entité contribue à mieux la
    protéger face aux risques cyber.
  </p>

  <hr />

  <h3>Commencez dès maintenant à protéger votre organisation contre les cyberattaques</h3>

  <div class="presentation">
    <ul class="texte-standard-md" role="list">
      <li><span><strong>12 mesures</strong> rapides à mettre en place</span></li>
      <li>
        <span>
          <strong>Pédagogique&nbsp;:</strong> on vulgarise la cyber pour vous
        </span>
      </li>
      <li>
        <span>
          <strong>Pratico-pratique&nbsp;:</strong> des outils pour vous aider
        </span>
      </li>
      <li><strong>Validez votre Cyberdépart</strong></li>
    </ul>

    <IllustrationNonRégulé />
  </div>

  <div class="action">
    <Lien
      apparence="bouton"
      icone="arrow-right-circle-fill"
      iconeADroite
      libelle="Je commence à sécuriser"
      taille="md"
      href="/modules/1?pageSource=simulateur-nis2"
    />
    <p class="texte-mention-xs">+{nombreOrganisationsAccompagnées} organisations accompagnées 🚀</p>
  </div>
</div>

<style lang="scss">
  @use '../../../../../../front/assets/styles/responsive' as *;

  .contenu {
    display: grid;
    gap: 1.5rem;

    p,
    h3,
    hr,
    ul {
      margin: 0;
    }

    hr {
      height: 1px;
      border: 0;
      background: var(--border-default-grey);
    }

    h3 {
      font-size: 1.5rem;
      line-height: 2rem;
    }

    .presentation {
      display: grid;
      align-items: center;
      gap: 1.5rem;

      @include a-partir-de(md) {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }

      ul {
        display: grid;
        gap: 0.5rem;
        padding: 0 0 0.5rem;
        list-style: none;

        li {
          display: flex;
          gap: 0.5rem;
          padding: 0;

          &:nth-child(1)::before {
            content: '⚡️' / '';
          }

          &:nth-child(2)::before {
            content: '💡' / '';
          }

          &:nth-child(3)::before {
            content: '✅' / '';
          }

          &:nth-child(4)::before {
            content: '🚀' / '';
          }
        }
      }
    }

    .action {
      display: grid;
      justify-items: center;
      gap: 1rem;
      padding-top: 0.5rem;

      .texte-mention-xs {
        color: var(--text-default-grey);
        font-size: 0.75rem;
        line-height: 1.25rem;
        text-align: center;
      }
    }
  }
</style>
