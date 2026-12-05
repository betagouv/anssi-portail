import axios from '@anssi-portail/axios';

export type APIStatistiques = {
  utilisateursInscrits: number;
  testsMaturite: {
    total: number;
    parNiveau: {
      insuffisant: number;
      emergent: number;
      intermediaire: number;
      confirme: number;
      optimal: number;
    };
  };
  diagnosticsCyber: number;
  satisfactionUtilisateur: number;
  miniTests: {
    vraiFaux: number;
    exposition: number;
    reflexesCyber: number;
  };
  parcoursSécurisation: {
    nombreDémarrés: number;
  };
};

export type Statistiques = {
  utilisateursInscrits: number;
  testsMaturite: APIStatistiques['testsMaturite'];
  satisfactionUtilisateur: number;
  testsRéalisés: number;
  démarchesDeSécurisation: number;
  démarchesDeSécurisationArrondies: number;
};

export const présenteAccompagnement = ({
  diagnosticsCyber,
  parcoursSécurisation,
}: Pick<APIStatistiques, 'diagnosticsCyber' | 'parcoursSécurisation'>) => {
  const démarchesDeSécurisation = diagnosticsCyber + parcoursSécurisation.nombreDémarrés;
  return { démarchesDeSécurisation, démarchesDeSécurisationArrondies: Math.floor(démarchesDeSécurisation / 100) * 100 };
};

export const présenteStatistiques = ({
  utilisateursInscrits,
  testsMaturite,
  diagnosticsCyber,
  satisfactionUtilisateur,
  miniTests,
  parcoursSécurisation,
}: APIStatistiques): Statistiques => {
  const testsRéalisés = miniTests.vraiFaux + testsMaturite.total + miniTests.exposition + miniTests.reflexesCyber;
  return {
    satisfactionUtilisateur,
    testsRéalisés,
    testsMaturite,
    utilisateursInscrits,
    ...présenteAccompagnement({ diagnosticsCyber, parcoursSécurisation }),
  };
};

export const récupèreStatistiquesMSC = async (options?: { urlBase: string }): Promise<Statistiques> => {
  const réponse = await axios.get<APIStatistiques>(`${options?.urlBase ?? ''}/api/statistiques`);
  return présenteStatistiques(réponse.data);
};
