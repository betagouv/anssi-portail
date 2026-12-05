import { parametresRepetes } from '#server/http/parametresRepetes';

import type { SuiviCréationCompte } from '@anssi-portail/msc/contexte';

export const suiviDe = (paramètres: URLSearchParams): SuiviCréationCompte => {
  const valeurs = parametresRepetes(paramètres);
  const campagne = typeof valeurs.campagne === 'string' ? valeurs.campagne : undefined;
  const source = typeof valeurs.pageSource === 'string' ? valeurs.pageSource : undefined;
  const redirection = typeof valeurs.redirectUrl === 'string' ? valeurs.redirectUrl : undefined;

  let parcoursDestination: 'allégé' | 'complet' | undefined;
  if (redirection && URL.canParse(redirection)) {
    const chemin = new URL(redirection).pathname;
    if (chemin === '/parcours-complet') parcoursDestination = 'complet';
    if (chemin === '/modules/1') parcoursDestination = 'allégé';
  }
  if (!campagne && !source && !parcoursDestination) return;
  return {
    ...(campagne && { campagne }),
    ...(source && { source }),
    ...(parcoursDestination && { parcoursDestination }),
  };
};
