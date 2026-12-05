import { RésultatTestExposition } from '@metier/mini-tests/exposition/resultatTestExposition.js';
import { RésultatTestHameçonnage } from '@metier/mini-tests/hameconnage/resultatTestHameconnage.js';
import { estMiniTest } from '@metier/mini-tests/mini-test.js';
import { RéactionMiniTest } from '@metier/mini-tests/reactionMiniTest.js';
import { RéflexesCyber } from '@metier/mini-tests/reflexes-cyber/reflexesCyber.js';
import { QuestionnaireVraiFaux } from '@metier/mini-tests/vrai-faux/questionnaireVraiFaux.js';
import type { Utilisateur } from '@metier/utilisateur.js';
import { RetourMiniTestDonné } from '@bus/evenements/retourMiniTestDonne.js';
import { TestExpositionRéalisé } from '@bus/evenements/TestExpositionRealise.js';
import { TestHameçonnageRéponseSoumise } from '@bus/evenements/testHameconnageReponseSoumise.js';
import { TestHameçonnageTerminé } from '@bus/evenements/testHameconnageTermine.js';

import type { ConfigurationServeur } from '../../configurationServeur.js';
import type { SaisieRéaction } from './reaction.js';
import { NOMBRE_DE_MAILS_HAMEÇONNAGE, type RéponseHameçonnage } from './reponseHameconnage.js';
import type { RéponseRéflexesCyber } from './reponseReflexesCyber.js';
import type { RéponseVraiFaux } from './reponseVraiFaux.js';
import type { SaisieTestExposition } from './testExposition.js';

export const opérationsMiniTests = ({
  adaptateurStatistiqueMiniTests,
  busEvenements,
  entrepotReactionMiniTest,
  entrepôtQuestionVraieFausse,
  entrepôtRésultatTestMaturité,
  entrepôtRésultatTestVraiFaux,
  entrepôtRésultatTestExposition,
  entrepôtRésultatTestHameçonnage,
  entrepôtRésultatTestRéflexesCyber,
}: ConfigurationServeur) => ({
  soumetRéponseVraiFaux: async (données: RéponseVraiFaux, utilisateur?: Utilisateur) => {
    const questions = await entrepôtQuestionVraieFausse.tous();
    await new QuestionnaireVraiFaux(questions).évalueRéponse({
      ...données,
      utilisateur,
      entrepôtRésultatTestVraiFaux,
      busÉvénements: busEvenements,
    });
  },
  soumetRéponseRéflexesCyber: async (données: RéponseRéflexesCyber, utilisateur?: Utilisateur) => {
    await new RéflexesCyber().consommeLaRéponse({
      ...données,
      utilisateur,
      entrepôtRésultatTestRéflexesCyber,
      busÉvénements: busEvenements,
    });
  },
  soumetRéponseHameçonnage: async (données: RéponseHameçonnage, utilisateur?: Utilisateur) => {
    const informationsUtilisateur = {
      email: utilisateur?.email,
      codeRegion: await utilisateur?.codeRegion(),
      codeSecteur: await utilisateur?.codeSecteur(),
      codeTrancheEffectif: await utilisateur?.codeTrancheEffectif(),
      parcours: utilisateur?.parcoursActuel() ?? undefined,
    };
    await busEvenements.publie(
      new TestHameçonnageRéponseSoumise({
        idCorrélation: données.idCorrélation,
        idMail: données.idMail,
        réponseCorrecte: données.réponse === 'bonne',
        ...informationsUtilisateur,
      })
    );
    if (données.numéroRéponse !== NOMBRE_DE_MAILS_HAMEÇONNAGE) return;
    if (utilisateur) {
      await entrepôtRésultatTestHameçonnage.ajoute(new RésultatTestHameçonnage({ utilisateur, score: données.score }));
    }
    await busEvenements.publie(
      new TestHameçonnageTerminé({ idCorrélation: données.idCorrélation, ...informationsUtilisateur })
    );
  },

  questionsVraiFaux: () => entrepôtQuestionVraieFausse.tous(),
  compteursEtRéactions: async () => {
    const [compteurMaturitéCyber, { vraiFaux, exposition, reflexesCyber, hameconnage }, réactions] = await Promise.all([
      entrepôtRésultatTestMaturité.taille(),
      adaptateurStatistiqueMiniTests.nombreDeMiniTestsRéalisés(),
      entrepotReactionMiniTest.tous(),
    ]);
    return {
      compteurs: {
        MaturiteCyber: Math.floor(compteurMaturitéCyber / 100) * 100,
        VraiFaux: Math.floor(vraiFaux / 100) * 100,
        Exposition: Math.floor(exposition / 100) * 100,
        ReflexesCyber: Math.floor(reflexesCyber / 100) * 100,
        Hameconnage: Math.floor(hameconnage / 100) * 100,
      },
      réactions: réactions.reduce<Record<string, Record<string, number>>>((acc, réaction) => {
        (acc[réaction.id] ??= {})[réaction.typeRéaction] = réaction.compteur;
        return acc;
      }, {}),
    };
  },
  soumetTestExposition: async (
    { typeOrganisation, secteur, facteursAggravant }: SaisieTestExposition,
    utilisateur?: Utilisateur
  ) => {
    if (utilisateur) {
      await entrepôtRésultatTestExposition.ajoute(new RésultatTestExposition({ utilisateur }));
    }
    await busEvenements.publie(
      new TestExpositionRéalisé(
        typeOrganisation,
        secteur,
        facteursAggravant,
        utilisateur?.email,
        await utilisateur?.codeRegion(),
        await utilisateur?.codeSecteur(),
        await utilisateur?.codeTrancheEffectif()
      )
    );
  },
  commente: async (miniTest: string, retour: 'POSITIF' | 'NEGATIF', commentaire?: string) => {
    if (!estMiniTest(miniTest)) return false;
    await busEvenements.publie(
      new RetourMiniTestDonné({
        retour,
        miniTest,
        ...(retour === 'NEGATIF' && { commentaire }),
      })
    );
    return true;
  },
  ajusteRéaction: async ({ miniTest, typeReaction }: SaisieRéaction, action: 'ajoute' | 'retire') => {
    const réactions = await entrepotReactionMiniTest.tous();
    const réaction = réactions.find((r) => r.id === miniTest && r.typeRéaction === typeReaction);

    if (action === 'retire') {
      if (!réaction) return false;
      réaction.retire();
      await entrepotReactionMiniTest.metsÀJour(réaction);
      return true;
    }

    if (réaction) {
      réaction.ajoute();
      await entrepotReactionMiniTest.metsÀJour(réaction);
    } else {
      await entrepotReactionMiniTest.ajoute(new RéactionMiniTest(miniTest, typeReaction, 1));
    }
    return true;
  },
  chargeRésultats: async (utilisateur?: Utilisateur) => {
    if (!utilisateur) return;
    const maturité = await entrepôtRésultatTestMaturité.dernierPourUtilisateur(utilisateur);
    const vraiFaux = await entrepôtRésultatTestVraiFaux.dernierPourUtilisateur(utilisateur);
    const exposition = await entrepôtRésultatTestExposition.dernierPourUtilisateur(utilisateur);
    const hameçonnage = await entrepôtRésultatTestHameçonnage.dernierPourUtilisateur(utilisateur);
    const réflexesCyber = await entrepôtRésultatTestRéflexesCyber.dernierPourUtilisateur(utilisateur);

    return {
      maturité: { réalisé: maturité !== undefined, niveau: maturité?.niveau() },
      vraiFaux: { réalisé: vraiFaux !== undefined },
      exposition: { réalisé: exposition !== undefined },
      hameçonnage: { réalisé: hameçonnage !== undefined },
      réflexesCyber: { réalisé: réflexesCyber !== undefined },
    };
  },
});
