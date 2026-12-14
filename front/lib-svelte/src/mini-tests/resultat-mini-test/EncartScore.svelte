<script lang="ts">
  type Props = {
    nombreDeQuestions: number;
    nombreDeBonnesRéponses: number;
    réponses: boolean[];
    résumé: string;

    urlBase: string;
  };

  const { nombreDeBonnesRéponses, nombreDeQuestions, réponses, résumé, urlBase }: Props = $props();

  const sourceIllustration = (réponseCorrecte: boolean) =>
    réponseCorrecte ? `${urlBase}/assets/icones/coche-verte.svg` : `${urlBase}/assets/icones/croix-rouge.svg`;
  const commentaireIllustration = (réponseCorrecte: boolean, positionQuestion: number) =>
    `${réponseCorrecte ? 'bonne' : 'mauvaise'} réponse donnée à la question ${positionQuestion} sur ${nombreDeQuestions}`;
</script>

<div class="encart-score">
  <p class="texte-mention-xs">SCORE</p>
  <p class="alternatif-xs">{nombreDeBonnesRéponses}/{nombreDeQuestions}</p>
  <p class="texte-article-lg">bonnes réponses</p>
  <div class="coches">
    {#each réponses as réponse, index (index)}
      {@const src = sourceIllustration(réponse)}
      {@const alt = commentaireIllustration(réponse, index + 1)}
      <img {src} {alt} />
    {/each}
  </div>
  <h6>{résumé}</h6>
</div>

<style lang="scss">
  @use '../../../../assets/styles/responsive' as *;
  @use '../../../../assets/styles/grille.scss' as *;

  .encart-score {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1rem;
    text-align: center;
    border-radius: 0.5rem;

    p {
      margin-bottom: 0;
    }

    .texte-mention-xs {
      font-weight: bold;
    }

    .alternatif-xs {
      font-size: 3rem;
      font-weight: bold;
      line-height: 4rem;
      color: var(--text-title-blue-france, #000091);

      @include a-partir-de(md) {
        font-size: 3.5rem;
      }
    }

    .texte-article-lg {
      color: var(--text-title-blue-france, #000091);
    }

    .coches {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 0.5rem;

      img {
        width: 1.5rem;
        height: 1.5rem;
      }
    }

    h6 {
      margin: 0;
    }
  }
</style>
