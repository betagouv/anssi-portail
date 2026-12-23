import type { AppartenancePaysUnionEuropeenne } from '../../../../../back/src/metier/nis2-simulateur/ChampsSimulateur.definitions';
import { contientUnParmi } from '../../../../../back/src/metier/nis2-simulateur/commun.predicats';

export const optionFrance = (contexte: string) => ({
  libellé: 'France',
  id: `radio-${contexte}-fr`,
  valeur: 'france' as const,
});

export const optionAutre = (contexte: string) => ({
  libellé: "Autres États membres de l'Union européenne",
  id: `radio-${contexte}-autre`,
  valeur: 'autre' as const,
});
export const optionHorsUe = (contexte: string) => ({
  libellé: 'Autres États hors Union européenne',
  id: `radio-${contexte}-horsue`,
  valeur: 'horsue' as const,
});

export function reponseEstComplete(reponse: {
  paysDecision?: AppartenancePaysUnionEuropeenne;
  paysOperation?: AppartenancePaysUnionEuropeenne;
  paysSalaries?: AppartenancePaysUnionEuropeenne;
}) {
  const { paysDecision, paysOperation, paysSalaries } = reponse;

  const decisionEnFranceOuUE = contientUnParmi(paysDecision)(['france', 'autre']);

  const decisionHorsUE = paysDecision === 'horsue';
  const operationEnFranceOuUE = contientUnParmi(paysOperation)(['france', 'autre']);

  const operationHorsUE = paysOperation === 'horsue';
  const paysSalariesRepondu = paysSalaries !== undefined;

  return decisionEnFranceOuUE || (decisionHorsUE && operationEnFranceOuUE) || (operationHorsUE && paysSalariesRepondu);
}
