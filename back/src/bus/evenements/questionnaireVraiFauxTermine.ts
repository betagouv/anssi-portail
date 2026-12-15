import { CodeRégion } from '@metier/referentielRegions.js';
import { CodeSecteur } from '@metier/referentielSecteurs.js';
import { CodeTrancheEffectif } from '@metier/referentielTranchesEffectifEtablissement.js';

import { EvenementDuBus } from '../busEvenements.js';

export class QuestionnaireVraiFauxTerminé implements EvenementDuBus {
  readonly idCorrélation: string;
  readonly idResultatTest: string;
  readonly email?: string;
  readonly codeRegion?: CodeRégion;
  readonly codeSecteur?: CodeSecteur;
  readonly codeTrancheEffectif?: CodeTrancheEffectif;
  constructor({
    idCorrélation,
    idResultatTest,
    email,
    codeRegion,
    codeSecteur,
    codeTrancheEffectif,
  }: {
    idCorrélation: string;
    idResultatTest: string;
    email?: string;
    codeRegion?: CodeRégion;
    codeSecteur?: CodeSecteur;
    codeTrancheEffectif?: CodeTrancheEffectif;
  }) {
    this.idCorrélation = idCorrélation;
    this.idResultatTest = idResultatTest;
    this.email = email;
    this.codeRegion = codeRegion;
    this.codeSecteur = codeSecteur;
    this.codeTrancheEffectif = codeTrancheEffectif;
  }
}
