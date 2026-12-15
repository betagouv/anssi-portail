import { Router } from 'express';

import { HttpStatusCode } from '@anssi-portail/axios';

import { MiniTest } from '@metier/mini-tests/mini-test.js';
import { EntrepôtRésultatTest } from '@metier/mini-tests/resultat-test/entrepotResultatTest.js';
import { RésultatTest } from '@metier/mini-tests/resultat-test/resultatTest.js';
import { ProprieteTestRevendiquee } from '@bus/evenements/proprieteTestRevendiquee.js';

import { ConfigurationServeur } from '../configurationServeur.js';
import { filetRouteAsynchrone } from '../middlewares/middleware.js';
import { corpsVide, valideCorpsRequete, valideParametresRequete } from '../zod.js';
import { schemaParametresRessourceResultatMiniTest } from './ressourceResultatMiniTest.schema.js';

const ressourceResultatMiniTest = ({
  entrepôtRésultatTestMaturité,
  entrepôtRésultatTestVraiFaux,
  entrepôtRésultatTestExposition,
  entrepôtRésultatTestRéflexesCyber,
  entrepôtRésultatTestHameçonnage,
  busEvenements,
  middleware,
  entrepotUtilisateur,
  adaptateurHachage,
  adaptateurRechercheEntreprise,
}: ConfigurationServeur) => {
  const routeur = Router();
  routeur.put(
    '/:typeTest/resultats/:id',
    middleware.verifieJWT,
    middleware.ajouteUtilisateurARequete(entrepotUtilisateur, adaptateurHachage),
    valideParametresRequete(schemaParametresRessourceResultatMiniTest),
    valideCorpsRequete(corpsVide),
    filetRouteAsynchrone(async (requete, reponse) => {
      const entrepôtsParTypeTest: Record<MiniTest, EntrepôtRésultatTest<RésultatTest>> = {
        'test-maturité': entrepôtRésultatTestMaturité,
        'vrai-faux': entrepôtRésultatTestVraiFaux,
        exposition: entrepôtRésultatTestExposition,
        'reflexes-cyber': entrepôtRésultatTestRéflexesCyber,
        hameconnage: entrepôtRésultatTestHameçonnage,
      };
      const entrepôt = entrepôtsParTypeTest[requete.params.typeTest as MiniTest];
      const resultatTest = await entrepôt.parId(requete.params.id as string);
      if (!resultatTest) {
        reponse.sendStatus(HttpStatusCode.NotFound);
        return;
      }

      const utilisateur = requete.utilisateur;

      if (resultatTest.utilisateur?.email && resultatTest.utilisateur.email !== utilisateur.email) {
        reponse.sendStatus(HttpStatusCode.Forbidden);
        return;
      }
      if (resultatTest.utilisateur?.email === utilisateur.email) {
        reponse.sendStatus(HttpStatusCode.Ok);
        return;
      }

      await resultatTest.revendiquePropriete(utilisateur, adaptateurRechercheEntreprise);

      await entrepôt.metsÀjour(resultatTest);
      await busEvenements.publie(
        new ProprieteTestRevendiquee({
          utilisateur,
          idResultatTest: resultatTest.id,
        })
      );
      reponse.sendStatus(HttpStatusCode.Ok);
    })
  );
  return routeur;
};

export { ressourceResultatMiniTest };
