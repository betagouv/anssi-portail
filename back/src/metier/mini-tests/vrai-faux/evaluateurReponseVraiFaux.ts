import { ÉvaluateurRéponseMiniTest } from '@metier/mini-tests/mini-test.js';
import { EntrepôtRésultatTest } from '@metier/mini-tests/resultat-test/entrepotResultatTest.js';
import { QuestionnaireVraiFauxRéponseSoumise } from '@bus/evenements/questionnaireVraiFauxReponseSoumise.js';
import { QuestionnaireVraiFauxTerminé } from '@bus/evenements/questionnaireVraiFauxTermine.js';

import { Utilisateur } from '../../utilisateur.js';
import { EntrepôtRésultatTestVraiFaux } from './entrepotResultatTestVraiFaux.js';
import { QuestionVraieFausse } from './questionVraieFausse.js';
import { RésultatTestVraiFaux } from './resultatTestVraiFaux.js';

export class ÉvaluateurRéponseVraiFaux extends ÉvaluateurRéponseMiniTest<RésultatTestVraiFaux> {
  constructor(
    private readonly questions: QuestionVraieFausse[],
    private idQuestion: string,
    private réponseUtilisateur: boolean,
    private readonly idCorrélation: string,
    private entrepôtRésultatTestVraiFaux: EntrepôtRésultatTestVraiFaux
  ) {
    super();
  }

  protected async événementTestTerminé(utilisateur: Utilisateur | undefined, résultat: RésultatTestVraiFaux) {
    const informationsUtilisateurs = await this.informationsUtilisateur(utilisateur);

    return new QuestionnaireVraiFauxTerminé({
      idCorrélation: this.idCorrélation,
      idResultatTest: résultat.id,
      ...informationsUtilisateurs,
    });
  }

  protected créeRésultatTest(utilisateur: Utilisateur | undefined, score: string) {
    return new RésultatTestVraiFaux({
      utilisateur,
      score,
    });
  }

  protected entrepôt(): EntrepôtRésultatTest<RésultatTestVraiFaux> {
    return this.entrepôtRésultatTestVraiFaux;
  }

  protected async événementRéponseSoumise(utilisateur: Utilisateur | undefined) {
    const informationsUtilisateurs = await this.informationsUtilisateur(utilisateur);
    return new QuestionnaireVraiFauxRéponseSoumise({
      idCorrélation: this.idCorrélation,
      idQuestion: this.idQuestion,
      réponseCorrecte: this.getRéponseCorrecte(this.réponseUtilisateur),
      ...informationsUtilisateurs,
    });
  }

  private getRéponseCorrecte(réponseUtilisateur: boolean) {
    const question = this.questions.find((q) => q.idQuestion === this.idQuestion);
    if (!question) {
      throw new Error('réponse à une question inconnue : ' + this.idQuestion);
    }

    return réponseUtilisateur === question?.idéeReçueEstVraie;
  }

  protected testFini() {
    return this.idQuestion === this.questions.at(-1)?.idQuestion;
  }
}
