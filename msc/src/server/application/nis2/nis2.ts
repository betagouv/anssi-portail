import { CalculEligibilite } from '@metier/nis2-simulateur/questionnaire/calculEligibilite.js';
import type { Langue, Referentiel } from '@metier/nis2/exigence.js';
import { SimulationNis2Terminee } from '@bus/evenements/simulationNis2Terminee.js';
import type { EtatQuestionnaire } from '$lib/nis2-simulateur/metier/EtatQuestionnaire.js';

import type { ConfigurationServeur } from '../../configurationServeur.js';
import { exporteCsv } from './exporteCsv.js';

export const opérationsNis2 = ({ busEvenements, entrepotExigence, fournisseurChemin }: ConfigurationServeur) => ({
  simulation: async (réponses: EtatQuestionnaire) => {
    const résultat = new CalculEligibilite(fournisseurChemin.back.csvNis2Simulateur()).evalueEligibilite(réponses);
    await busEvenements.publie(new SimulationNis2Terminee(résultat));
  },
  exporteCsv: async (source: Referentiel, cible: Referentiel, langue: Langue) =>
    exporteCsv(await entrepotExigence.parReferentiel(source, cible), langue),
  exigences: (source: Referentiel, cible: Referentiel) => entrepotExigence.parReferentiel(source, cible),
});
