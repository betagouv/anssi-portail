import { non } from '$lib/nis2-simulateur/metier/commun.predicats';
import type { EtatQuestionnaire } from '$lib/nis2-simulateur/metier/EtatQuestionnaire';
import type { SecteurSimple } from '$lib/nis2-simulateur/metier/SecteurActivite.definitions';
import type { SousSecteurActivite } from '$lib/nis2-simulateur/metier/SousSecteurActivite.definitions';

import { estUnSecteurAvecDesSousSecteurs } from './SecteurActivite.predicats';
import { estSousSecteurListe } from './SousSecteurActivite.predicats';

export const sélectionneSecteursPourSaisieActivités = (
  état: EtatQuestionnaire
): (SecteurSimple | SousSecteurActivite)[] => {
  const elements = [...état.secteurActivite, ...état.sousSecteurActivite];
  const sansSousSecteurs = elements.filter(non(estUnSecteurAvecDesSousSecteurs)).filter(estSousSecteurListe);

  return sansSousSecteurs as (SecteurSimple | SousSecteurActivite)[];
};
