import { AdaptateurObservatoireMAC } from '@infra/observatoireDesDonnees/adaptateurObservatoireMAC.js';

import { AdaptateurStatistiqueParcours } from './adaptateurStatistiqueParcours.js';
import { EntrepotUtilisateur } from './entrepotUtilisateur.js';
import { AdaptateurStatistiqueMiniTests } from './mini-tests/adaptateurStatistiqueMiniTests.js';
import { EntrepôtRésultatTestMaturité } from './mini-tests/maturite-cyber/entrepotResultatTestMaturite.js';
import { IdNiveauMaturite } from './mini-tests/maturite-cyber/resultatTestMaturite.js';

const SATISFACTION_UTILISATEUR = 92;

export type Statistiques = {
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
    hameconnage: number;
  };
  parcoursSécurisation: {
    nombreDémarrés: number;
  };
};

type SourcesAccompagnement = {
  adaptateurObservatoireMAC: AdaptateurObservatoireMAC;
  adaptateurStatistiqueParcours: AdaptateurStatistiqueParcours;
};

export const statistiquesAccompagnement = async ({
  adaptateurObservatoireMAC,
  adaptateurStatistiqueParcours,
}: SourcesAccompagnement) => {
  const [diagnostics, nombreDémarrés] = await Promise.all([
    adaptateurObservatoireMAC.dernierNombreDeDiagnostics(),
    adaptateurStatistiqueParcours.nombreDeParcoursDémarrés(),
  ]);
  return { diagnosticsCyber: diagnostics?.total ?? 0, parcoursSécurisation: { nombreDémarrés } };
};

export const calculeStatistiques = async ({
  adaptateurObservatoireMAC,
  adaptateurStatistiqueMiniTests,
  adaptateurStatistiqueParcours,
  entrepôtRésultatTestMaturité,
  entrepotUtilisateur,
}: SourcesAccompagnement & {
  adaptateurStatistiqueMiniTests: AdaptateurStatistiqueMiniTests;
  entrepôtRésultatTestMaturité: EntrepôtRésultatTestMaturité;
  entrepotUtilisateur: EntrepotUtilisateur;
}): Promise<Statistiques> => {
  const tousLesTests = await entrepôtRésultatTestMaturité.tousEnOmettantUtilisateur();
  const listeDesNiveaux: IdNiveauMaturite[] = tousLesTests.map((test) => test.niveau());
  const parNiveau = listeDesNiveaux.reduce(
    (accumulateur, niveau) => {
      if (niveau === 'insuffisant') {
        accumulateur.insuffisant++;
      }
      if (niveau === 'emergent') {
        accumulateur.emergent++;
      }
      if (niveau === 'intermediaire') {
        accumulateur.intermediaire++;
      }
      if (niveau === 'confirme') {
        accumulateur.confirme++;
      }
      if (niveau === 'optimal') {
        accumulateur.optimal++;
      }
      return accumulateur;
    },
    {
      insuffisant: 0,
      emergent: 0,
      intermediaire: 0,
      confirme: 0,
      optimal: 0,
    } as Statistiques['testsMaturite']['parNiveau']
  );
  const miniTests = await adaptateurStatistiqueMiniTests.nombreDeMiniTestsRéalisés();
  const accompagnement = await statistiquesAccompagnement({ adaptateurObservatoireMAC, adaptateurStatistiqueParcours });
  return {
    utilisateursInscrits: await entrepotUtilisateur.taille(),
    testsMaturite: {
      total: await entrepôtRésultatTestMaturité.taille(),
      parNiveau,
    },
    ...accompagnement,
    satisfactionUtilisateur: SATISFACTION_UTILISATEUR,
    miniTests,
  };
};
