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

export const présenteStatistiques = ({
  utilisateursInscrits,
  testsMaturite,
  diagnosticsCyber,
  satisfactionUtilisateur,
  miniTests,
  parcoursSécurisation,
}: APIStatistiques): Statistiques => {
  const testsRéalisés = miniTests.vraiFaux + testsMaturite.total + miniTests.exposition + miniTests.reflexesCyber;
  const démarchesDeSécurisation = diagnosticsCyber + parcoursSécurisation.nombreDémarrés;
  return {
    satisfactionUtilisateur,
    testsRéalisés,
    testsMaturite,
    utilisateursInscrits,
    démarchesDeSécurisation,
    démarchesDeSécurisationArrondies: Math.floor(démarchesDeSécurisation / 100) * 100,
  };
};

export const récupèreStatistiquesMSC = async (options?: { urlBase: string }): Promise<Statistiques> => {
  const réponse = await axios.get<APIStatistiques>(`${options?.urlBase ?? ''}/api/statistiques`);
  return présenteStatistiques(réponse.data);
};
