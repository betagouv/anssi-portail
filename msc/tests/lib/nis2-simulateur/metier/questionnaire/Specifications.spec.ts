import { beforeEach, describe, expect, it } from 'vitest';

import { EtatQuestionnaire, EtatQuestionnaireVide } from '$lib/nis2-simulateur/metier/EtatQuestionnaire.js';
import { RegleEntiteOSE } from '$lib/nis2-simulateur/metier/questionnaire/regles/RegleEntiteOSE.js';
import { Specifications } from '$lib/nis2-simulateur/metier/questionnaire/Specifications.js';
import { ResultatEligibilite } from '$lib/nis2-simulateur/metier/Regulation.definitions.js';

describe('Les spécifications', () => {
  const resultatDeLaSpec: ResultatEligibilite = {
    regulation: 'Regule',
    typeEntite: 'EntiteEssentielle',
    pointsAttention: { precisions: [] },
  };

  let entiteOseOuiEstReguleEE: Specifications;

  beforeEach(() => {
    entiteOseOuiEstReguleEE = new Specifications([new RegleEntiteOSE(['oui'])], resultatDeLaSpec, 'R1000');
  });

  it('retourne le résultat spécifié si toutes les réponses du questionnaire sont conformes aux règles', () => {
    const entiteOui: EtatQuestionnaire = {
      ...EtatQuestionnaireVide,
      designationOperateurServicesEssentiels: ['oui'],
    };

    const resultat = entiteOseOuiEstReguleEE.evalue(entiteOui);

    expect(resultat).toBe(resultatDeLaSpec);
  });

  it("retourne `undefined` dès qu'une réponse du questionnaire n'est pas conforme à une règle", () => {
    const entiteNon: EtatQuestionnaire = {
      ...EtatQuestionnaireVide,
      designationOperateurServicesEssentiels: ['non'],
    };

    const resultat = entiteOseOuiEstReguleEE.evalue(entiteNon);

    expect(resultat).toBeUndefined();
  });
});
