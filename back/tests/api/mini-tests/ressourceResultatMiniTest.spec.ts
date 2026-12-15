import { Express } from 'express';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

import { RésultatTestExposition } from '@metier/mini-tests/exposition/resultatTestExposition.js';
import { RésultatTestHameçonnage } from '@metier/mini-tests/hameconnage/resultatTestHameconnage.js';
import { MiniTest, miniTest } from '@metier/mini-tests/mini-test.js';
import { RésultatTestRéflexesCyber } from '@metier/mini-tests/reflexes-cyber/resultatTestReflexesCyber.js';
import { EntrepôtRésultatTest } from '@metier/mini-tests/resultat-test/entrepotResultatTest.js';
import { RésultatTest } from '@metier/mini-tests/resultat-test/resultatTest.js';
import { RésultatTestVraiFaux } from '@metier/mini-tests/vrai-faux/resultatTestVraiFaux.js';
import { Utilisateur } from '@metier/utilisateur.js';
import { creeServeur } from '@api/msc/index.js';
import { ProprieteTestRevendiquee } from '@bus/evenements/proprieteTestRevendiquee.js';

import { fabriqueBusPourLesTests, MockBusEvenement } from '../../bus/busPourLesTests.js';
import { EntrepôtRésultatTestExpositionMémoire } from '../../persistance/entrepotResultatTestExpositionMemoire.js';
import { EntrepôtRésultatTestHameçonnageMémoire } from '../../persistance/entrepotResultatTestHameconnageMemoire.js';
import { EntrepôtRésultatTestMaturitéMémoire } from '../../persistance/entrepotResultatTestMaturiteMemoire.js';
import { EntrepôtRésultatTestRéflexesCyberMémoire } from '../../persistance/entrepotResultatTestReflexesCyberMemoire.js';
import { EntrepôtRésultatTestVraiFauxMémoire } from '../../persistance/entrepotResultatTestVraiFauxMemoire.js';
import { EntrepotUtilisateurMemoire } from '../../persistance/entrepotUtilisateurMemoire.js';
import { encodeSession } from '../cookie.js';
import { configurationDeTestDuServeur, fauxRapporteur } from '../fauxObjets.js';
import { hectorDurant, jeanneDupont } from '../objetsPretsALEmploi.js';
import { unRésultatDeTestDeMaturité } from './maturite-cyber/constructeurResultatTestMaturite.js';

type CasDeTest = {
  entrepôt: EntrepôtRésultatTest<RésultatTest>;
  configuration: Record<string, EntrepôtRésultatTest<RésultatTest>>;
  unRésultat: (id: string, utilisateur?: Utilisateur) => Promise<RésultatTest>;
};

const fabriqueLesCas = (): Record<MiniTest, CasDeTest> => {
  const maturité = new EntrepôtRésultatTestMaturitéMémoire();
  const vraiFaux = new EntrepôtRésultatTestVraiFauxMémoire();
  const exposition = new EntrepôtRésultatTestExpositionMémoire();
  const réflexesCyber = new EntrepôtRésultatTestRéflexesCyberMémoire();
  const hameçonnage = new EntrepôtRésultatTestHameçonnageMémoire();

  return {
    'test-maturité': {
      entrepôt: maturité,
      configuration: { entrepôtRésultatTestMaturité: maturité },
      unRésultat: async (id, utilisateur) => {
        const constructeur = unRésultatDeTestDeMaturité().avecId(id);
        return (utilisateur ? constructeur.pour(utilisateur) : constructeur).construis();
      },
    },
    'vrai-faux': {
      entrepôt: vraiFaux,
      configuration: { entrepôtRésultatTestVraiFaux: vraiFaux },
      unRésultat: async (id, utilisateur) => new RésultatTestVraiFaux({ id, utilisateur, score: '3/5' }),
    },
    exposition: {
      entrepôt: exposition,
      configuration: { entrepôtRésultatTestExposition: exposition },
      unRésultat: async (id, utilisateur) => new RésultatTestExposition({ id, utilisateur }),
    },
    'reflexes-cyber': {
      entrepôt: réflexesCyber,
      configuration: { entrepôtRésultatTestRéflexesCyber: réflexesCyber },
      unRésultat: async (id, utilisateur) => new RésultatTestRéflexesCyber({ id, utilisateur, score: '4/6' }),
    },
    hameconnage: {
      entrepôt: hameçonnage,
      configuration: { entrepôtRésultatTestHameçonnage: hameçonnage },
      unRésultat: async (id, utilisateur) => new RésultatTestHameçonnage({ id, utilisateur, score: '2/4' }),
    },
  };
};

describe('La ressource qui gère la revendication d’un résultat de mini-test', () => {
  let serveur: Express;
  let cas: Record<MiniTest, CasDeTest>;
  let cookieJeanneDupont: string;
  let busEvenements: MockBusEvenement;

  beforeEach(async () => {
    cas = fabriqueLesCas();
    const entrepotUtilisateur = new EntrepotUtilisateurMemoire();
    await entrepotUtilisateur.ajoute(jeanneDupont);
    cookieJeanneDupont = encodeSession({ email: jeanneDupont.email, token: 'token' });
    busEvenements = fabriqueBusPourLesTests(fauxRapporteur);
    serveur = creeServeur({
      ...configurationDeTestDuServeur,
      ...Object.assign({}, ...Object.values(cas).map((c) => c.configuration)),
      busEvenements,
      entrepotUtilisateur,
    });
  });

  describe.each(miniTest)('sur requête PUT pour le type « %s »', (typeTest) => {
    const url = (id: string) => `/api/mini-tests/${typeTest}/resultats/${id}`;

    it('refuse la mise à jour si le résultat a déjà été revendiqué par un autre utilisateur', async () => {
      const { entrepôt, unRésultat } = cas[typeTest];
      await entrepôt.ajoute(await unRésultat('r1', hectorDurant));

      const reponse = await request(serveur).put(url('r1')).set('Cookie', [cookieJeanneDupont]).send();

      expect(reponse.status).toBe(HttpStatusCode.Forbidden);
      expect((await entrepôt.parId('r1'))!.utilisateur).toBe(hectorDurant);
      busEvenements.naPasRecuDEvenement(ProprieteTestRevendiquee);
    });

    it('ne fait rien si le résultat a déjà été revendiqué par cet utilisateur', async () => {
      const { entrepôt, unRésultat } = cas[typeTest];
      await entrepôt.ajoute(await unRésultat('r1', jeanneDupont));

      const reponse = await request(serveur).put(url('r1')).set('Cookie', [cookieJeanneDupont]).send();

      expect(reponse.status).toBe(HttpStatusCode.Ok);
      busEvenements.naPasRecuDEvenement(ProprieteTestRevendiquee);
    });

    it("associe l'utilisateur courant au résultat", async () => {
      const { entrepôt, unRésultat } = cas[typeTest];
      await entrepôt.ajoute(await unRésultat('r1'));

      const reponse = await request(serveur).put(url('r1')).set('Cookie', [cookieJeanneDupont]).send();

      expect(reponse.status).toBe(HttpStatusCode.Ok);
      expect((await entrepôt.parId('r1'))!.utilisateur).toBe(jeanneDupont);
    });

    it('publie un événement de revendication de propriété du test', async () => {
      const { entrepôt, unRésultat } = cas[typeTest];
      await entrepôt.ajoute(await unRésultat('r1'));

      await request(serveur).put(url('r1')).set('Cookie', [cookieJeanneDupont]).send();

      busEvenements.aRecuUnEvenement(ProprieteTestRevendiquee);
      const evenement = busEvenements.recupereEvenement(ProprieteTestRevendiquee);
      expect(evenement!.utilisateur).toBe(jeanneDupont);
      expect(evenement!.idResultatTest).toBe('r1');
    });

    it("renvoie une erreur 404 lorsque le résultat n'existe pas", async () => {
      const reponse = await request(serveur).put(url('r1')).set('Cookie', [cookieJeanneDupont]).send();

      expect(reponse.status).toBe(HttpStatusCode.NotFound);
    });

    it('ne trouve pas un résultat appartenant à un autre type de test', async () => {
      const autre = Object.values(cas).find((c) => c !== cas[typeTest])!;
      await autre.entrepôt.ajoute(await autre.unRésultat('r1'));

      const reponse = await request(serveur).put(url('r1')).set('Cookie', [cookieJeanneDupont]).send();

      expect(reponse.status).toBe(HttpStatusCode.NotFound);
    });

    it('refuse les requêtes non connectées', async () => {
      const reponse = await request(serveur).put(url('r1')).set('Cookie', []).send();

      expect(reponse.status).toBe(HttpStatusCode.Unauthorized);
    });
  });

  it('renvoie une erreur 404 pour un type de test inconnu', async () => {
    const reponse = await request(serveur)
      .put('/api/mini-tests/inconnu/resultats/r1')
      .set('Cookie', [cookieJeanneDupont])
      .send();

    expect(reponse.status).toBe(HttpStatusCode.NotFound);
  });

  it('complète la région, le secteur et la taille du résultat de maturité avec les informations de l’organisation', async () => {
    const { entrepôt } = cas['test-maturité'];
    await entrepôt.ajoute(
      await unRésultatDeTestDeMaturité()
        .avecId('r1')
        .avecRégion(undefined)
        .avecSecteur(undefined)
        .avecTailleOrganisation(undefined)
        .construis()
    );

    await request(serveur).put('/api/mini-tests/test-maturité/resultats/r1').set('Cookie', [cookieJeanneDupont]).send();

    const resultat = (await entrepôt.parId('r1')) as unknown as Record<string, unknown>;
    expect(resultat.region).toBeDefined();
    expect(resultat.secteur).toBeDefined();
    expect(resultat.tailleOrganisation).toBeDefined();
  });
});
