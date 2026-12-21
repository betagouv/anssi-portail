import axios from 'axios';

import { profilStore } from '@identification/profil.store';
import type { FacteurAggravant, Secteur, TypeOrganisation } from '@mini-tests/exposition/expositionCyberattaques';
import { enregistreIdResultatTestPourRevendication } from '@mini-tests/maturite-cyber/resultats/resultatTest';
import type { MiniTest } from '@mini-tests/miniTest';

const enregistreIdPourRevendicationSiAnonyme = (typeTest: MiniTest, donnees?: { id?: string }) => {
  if (profilStore.utilisateurEstConnecte()) return;
  if (donnees?.id) enregistreIdResultatTestPourRevendication(donnees.id, typeTest);
};

export const publieRéponseQuestionnaireVraiFaux = async (
  réponse: {
    idCorrélation: string;
    idQuestion: string;
    réponseUtilisateur: boolean;
    score: string;
  },
  options?: { urlBase?: string }
): Promise<void> => {
  const { data } = await axios.post(`${options?.urlBase ?? ''}/api/mini-tests/vrai-faux/reponses`, réponse);
  enregistreIdPourRevendicationSiAnonyme('vrai-faux', data);
};

export const publieRéponseQuestionnaireExposition = async (
  réponse: {
    typeOrganisation: TypeOrganisation;
    secteur?: Secteur;
    facteursAggravant: FacteurAggravant[];
  },
  options?: { urlBase?: string }
): Promise<void> => {
  const { data } = await axios.post(`${options?.urlBase ?? ''}/api/mini-tests/exposition/tests`, réponse);
  enregistreIdPourRevendicationSiAnonyme('exposition', data);
};

export const publieRéponseTestHameçonnage = async (
  réponse: {
    idCorrélation: string;
    idMail: string;
    réponse: 'bonne' | 'mauvaise';
    numéroRéponse: number;
    score: string;
  },
  options?: { urlBase?: string }
): Promise<void> => {
  const { data } = await axios.post(`${options?.urlBase ?? ''}/api/mini-tests/hameconnage/reponses`, réponse);
  enregistreIdPourRevendicationSiAnonyme('hameconnage', data);
};

export const publieRéponseSimulationRéflexesCyber = async (
  réponse: {
    idCorrélation: string;
    idScénario: string;
    idRôle: string;
    numéroÉvènement: number;
    réflexe: 'bon' | 'mauvais' | 'aucun';
    score: string;
  },
  options?: { urlBase?: string }
) => {
  const { data } = await axios.post(`${options?.urlBase ?? ''}/api/mini-tests/reflexes-cyber/reponses`, réponse);
  enregistreIdPourRevendicationSiAnonyme('reflexes-cyber', data);
};
