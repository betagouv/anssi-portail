import { ÉvaluateurRéponseMiniTest } from '@metier/mini-tests/mini-test.js';
import { EntrepôtRésultatTest } from '@metier/mini-tests/resultat-test/entrepotResultatTest.js';
import { TestHameçonnageRéponseSoumise } from '@bus/evenements/testHameconnageReponseSoumise.js';
import { TestHameçonnageTerminé } from '@bus/evenements/testHameconnageTermine.js';

import { Utilisateur } from '../../utilisateur.js';
import { EntrepôtRésultatTestHameçonnage } from './entrepotResultatTestHameconnage.js';
import { NOMBRE_DE_MAILS_HAMEÇONNAGE } from './hameconnage.js';
import { RésultatTestHameçonnage } from './resultatTestHameconnage.js';

export type RéponseHameçonnage = 'bonne' | 'mauvaise';

export class ÉvaluateurRéponseHameçonnage extends ÉvaluateurRéponseMiniTest<RésultatTestHameçonnage> {
  constructor(
    private readonly idMail: string,
    private readonly réponse: RéponseHameçonnage,
    private readonly numéroRéponse: number,
    private readonly idCorrélation: string,
    private readonly entrepôtRésultatTestHameçonnage: EntrepôtRésultatTestHameçonnage
  ) {
    super();
  }

  protected async événementTestTerminé(utilisateur: Utilisateur | undefined, résultat: RésultatTestHameçonnage) {
    return new TestHameçonnageTerminé({
      idCorrélation: this.idCorrélation,
      idResultatTest: résultat.id,
      ...(await this.informationsUtilisateurAvecParcours(utilisateur)),
    });
  }

  protected async événementRéponseSoumise(utilisateur: Utilisateur | undefined) {
    return new TestHameçonnageRéponseSoumise({
      idCorrélation: this.idCorrélation,
      idMail: this.idMail,
      réponseCorrecte: this.réponse === 'bonne',
      ...(await this.informationsUtilisateurAvecParcours(utilisateur)),
    });
  }

  protected créeRésultatTest(utilisateur: Utilisateur | undefined, score: string) {
    return new RésultatTestHameçonnage({ utilisateur, score });
  }

  protected entrepôt(): EntrepôtRésultatTest<RésultatTestHameçonnage> {
    return this.entrepôtRésultatTestHameçonnage;
  }

  protected testFini() {
    return this.numéroRéponse === NOMBRE_DE_MAILS_HAMEÇONNAGE;
  }

  private async informationsUtilisateurAvecParcours(utilisateur: Utilisateur | undefined) {
    return {
      ...(await this.informationsUtilisateur(utilisateur)),
      parcours: utilisateur?.parcoursActuel() ?? undefined,
    };
  }
}
