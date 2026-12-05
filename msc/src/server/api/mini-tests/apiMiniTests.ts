import type { ZodType } from 'zod';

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
import { valideLeCorpsJSON } from '@http/corpsJson.js';

import type { ConfigurationServeur } from '../../configurationServeur.js';
import { schemaRetourUtilisateur } from '../../http/schemaRetourUtilisateur.js';
import { schemaPostTestExposition } from './exposition/ressourceTestsExposition.schema.js';
import {
  NOMBRE_DE_MAILS_HAMEÇONNAGE,
  schémaPostRéponsesHameçonnage,
} from './hameconnage/ressourceReponsesHameconnage.schema.js';
import { schemaPostRéponsesRéflexesCyber } from './reflexes-cyber/ressourceReponsesReflexesCyber.schema.js';
import { schemaParametresRessourceReactionMiniTest } from './ressourceReactionMiniTest.schema.js';
import { schemaPostRéponsesVraiFaux } from './vrai-faux/ressourceReponsesVraiFaux.schemas.js';

const soumission =
  <T>(schéma: ZodType<T>, opération: (données: T, utilisateur?: Utilisateur) => Promise<void>) =>
  async (requête: Request, utilisateur?: Utilisateur) => {
    const validation = await valideLeCorpsJSON(requête, schéma);
    if ('erreur' in validation) return validation.erreur;
    await opération(validation.données, utilisateur);
    return new Response('Created', { status: 201 });
  };

export const apiMiniTests = ({
  adaptateurStatistiqueMiniTests,
  busEvenements,
  entrepotReactionMiniTest,
  entrepôtQuestionVraieFausse,
  entrepôtRésultatTestMaturité,
  entrepôtRésultatTestVraiFaux,
  entrepôtRésultatTestExposition,
  entrepôtRésultatTestHameçonnage,
  entrepôtRésultatTestRéflexesCyber,
}: ConfigurationServeur) => {
  const traitements = {
    'vrai-faux': soumission(schemaPostRéponsesVraiFaux, async (données, utilisateur) => {
      const questions = await entrepôtQuestionVraieFausse.tous();
      await new QuestionnaireVraiFaux(questions).évalueRéponse({
        ...données,
        utilisateur,
        entrepôtRésultatTestVraiFaux,
        busÉvénements: busEvenements,
      });
    }),
    'reflexes-cyber': soumission(schemaPostRéponsesRéflexesCyber, async (données, utilisateur) => {
      await new RéflexesCyber().consommeLaRéponse({
        ...données,
        utilisateur,
        entrepôtRésultatTestRéflexesCyber,
        busÉvénements: busEvenements,
      });
    }),
    hameconnage: soumission(schémaPostRéponsesHameçonnage, async (données, utilisateur) => {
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
        await entrepôtRésultatTestHameçonnage.ajoute(
          new RésultatTestHameçonnage({ utilisateur, score: données.score })
        );
      }
      await busEvenements.publie(
        new TestHameçonnageTerminé({ idCorrélation: données.idCorrélation, ...informationsUtilisateur })
      );
    }),
  };

  return {
    questionsVraiFaux: async () => Response.json(await entrepôtQuestionVraieFausse.tous()),
    compteursEtRéactions: async () => {
      const [compteurMaturitéCyber, { vraiFaux, exposition, reflexesCyber, hameconnage }, réactions] =
        await Promise.all([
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
    soumetRéponse: (requête: Request, miniTest: string, utilisateur?: Utilisateur) => {
      if (!Object.hasOwn(traitements, miniTest)) return Promise.resolve(new Response('Not Found', { status: 404 }));
      return traitements[miniTest as keyof typeof traitements](requête, utilisateur);
    },
    soumetTestExposition: soumission(
      schemaPostTestExposition,
      async ({ typeOrganisation, secteur, facteursAggravant }, utilisateur) => {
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
      }
    ),
    commente: async (requête: Request, miniTest: string) => {
      const validation = await valideLeCorpsJSON(requête, schemaRetourUtilisateur);
      if ('erreur' in validation) return validation.erreur;
      if (!estMiniTest(miniTest)) return new Response('Not Found', { status: 404 });

      const { retour } = validation.données;
      await busEvenements.publie(
        new RetourMiniTestDonné({
          retour,
          miniTest,
          ...(retour === 'NEGATIF' && { commentaire: validation.données.commentaire }),
        })
      );
      return new Response(null, { status: 201 });
    },
    ajusteRéaction: async (paramètres: Record<string, string>, action: 'ajoute' | 'retire') => {
      const validation = schemaParametresRessourceReactionMiniTest.safeParse(paramètres);
      if (!validation.success) return new Response('Not Found', { status: 404 });
      const { miniTest, typeReaction } = validation.data;
      const réactions = await entrepotReactionMiniTest.tous();
      const réaction = réactions.find((r) => r.id === miniTest && r.typeRéaction === typeReaction);

      if (action === 'retire') {
        if (!réaction) return new Response('Not Found', { status: 404 });
        réaction.retire();
        await entrepotReactionMiniTest.metsÀJour(réaction);
        return new Response('OK');
      }

      if (réaction) {
        réaction.ajoute();
        await entrepotReactionMiniTest.metsÀJour(réaction);
      } else {
        await entrepotReactionMiniTest.ajoute(new RéactionMiniTest(miniTest, typeReaction, 1));
      }
      return new Response('Created', { status: 201 });
    },
    chargeRésultats: async (utilisateur?: Utilisateur) => {
      if (!utilisateur) return new Response('Internal Server Error', { status: 500 });
      const maturité = await entrepôtRésultatTestMaturité.dernierPourUtilisateur(utilisateur);
      const vraiFaux = await entrepôtRésultatTestVraiFaux.dernierPourUtilisateur(utilisateur);
      const exposition = await entrepôtRésultatTestExposition.dernierPourUtilisateur(utilisateur);
      const hameçonnage = await entrepôtRésultatTestHameçonnage.dernierPourUtilisateur(utilisateur);
      const réflexesCyber = await entrepôtRésultatTestRéflexesCyber.dernierPourUtilisateur(utilisateur);

      return Response.json({
        maturité: { réalisé: maturité !== undefined, niveau: maturité?.niveau() },
        vraiFaux: { réalisé: vraiFaux !== undefined },
        exposition: { réalisé: exposition !== undefined },
        hameçonnage: { réalisé: hameçonnage !== undefined },
        réflexesCyber: { réalisé: réflexesCyber !== undefined },
      });
    },
  };
};
