import { Express } from 'express';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

import { RésultatTestMaturité } from '@metier/mini-tests/maturite-cyber/resultatTestMaturite.js';
import { Utilisateur } from '@metier/utilisateur.js';
import { creeServeur } from '@api/msc/index.js';
import { ProprieteTestRevendiquee } from '@bus/evenements/proprieteTestRevendiquee.js';
import { TestRealise } from '@bus/evenements/testRealise.js';

import { fabriqueBusPourLesTests, MockBusEvenement } from '../../../bus/busPourLesTests.js';
import { EntrepôtRésultatTestMaturitéMémoire } from '../../../persistance/entrepotResultatTestMaturiteMemoire.js';
import { EntrepotUtilisateurMemoire } from '../../../persistance/entrepotUtilisateurMemoire.js';
import { encodeSession } from '../../cookie.js';
import { configurationDeTestDuServeur, fauxAdaptateurRechercheEntreprise, fauxRapporteur } from '../../fauxObjets.js';
import { hectorDurant, jeanneDupont } from '../../objetsPretsALEmploi.js';
import { unRésultatDeTestDeMaturité } from './constructeurResultatTestMaturite.js';

const REGEX_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[089ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe('La ressource qui gère les résultats de test de maturité', () => {
  let serveur: Express;
  let busEvenements: MockBusEvenement;
  let entrepôtRésultatTestMaturité: EntrepôtRésultatTestMaturitéMémoire;
  let entrepotUtilisateur: EntrepotUtilisateurMemoire;

  const donneesCorrectes = {
    region: 'FR-NOR',
    secteur: 'J',
    tailleOrganisation: '51',
    reponses: {
      'prise-en-compte-risque': 2,
      pilotage: 3,
      budget: 5,
      'ressources-humaines': 3,
      'adoption-solutions': 2,
      posture: 3,
    },
    codeSessionGroupe: undefined,
  };

  beforeEach(() => {
    busEvenements = fabriqueBusPourLesTests(fauxRapporteur);
    entrepôtRésultatTestMaturité = new EntrepôtRésultatTestMaturitéMémoire();
    entrepotUtilisateur = new EntrepotUtilisateurMemoire();
    entrepotUtilisateur.ajoute(jeanneDupont);
    serveur = creeServeur({
      ...configurationDeTestDuServeur,
      busEvenements,
      entrepôtRésultatTestMaturité,
      entrepotUtilisateur,
    });
  });

  describe('sur requête POST', () => {
    it('répond 201', async () => {
      const reponse = await request(serveur).post('/api/resultats-test').send(donneesCorrectes);

      expect(reponse.status).toBe(HttpStatusCode.Created);
    });

    describe('concernant la délégation à l’évaluateur', () => {
      it('publie l’évènement TestRealise', async () => {
        await request(serveur).post('/api/resultats-test').send(donneesCorrectes);

        expect(busEvenements.aRecuUnEvenement(TestRealise)).toBeTruthy();
      });

      it("retourne l'identifiant du résultat entreposé", async () => {
        const reponse = await request(serveur).post('/api/resultats-test').send(donneesCorrectes);

        const resultatSauvegarde = (await entrepôtRésultatTestMaturité.tous())[0];
        expect(resultatSauvegarde.id).toMatch(REGEX_UUID);
        expect(reponse.body).toEqual({ id: resultatSauvegarde.id });
      });

      it("transmet l'utilisateur connecté à l'évaluateur", async () => {
        const cookie = encodeSession({ email: jeanneDupont.email, token: 'valide' });

        await request(serveur).post('/api/resultats-test').set('Cookie', [cookie]).send(donneesCorrectes);

        expect((await entrepôtRésultatTestMaturité.dernierPourUtilisateur(jeanneDupont))?.utilisateur).toBe(
          jeanneDupont
        );
        expect(busEvenements.recupereEvenement(ProprieteTestRevendiquee)?.utilisateur).toBe(jeanneDupont);
      });
    });

    describe('concernant la validation des données', () => {
      const requeteAvecDonneeIncorrecte = async (donnees: Record<string, unknown>) => {
        return await request(serveur)
          .post('/api/resultats-test')
          .send({
            ...donneesCorrectes,
            ...donnees,
          });
      };

      it('accepte une région avec une valeur "nulle"', async () => {
        const reponse = await requeteAvecDonneeIncorrecte({
          region: null,
        });

        expect(reponse.status).toBe(HttpStatusCode.Created);
        const evenement = busEvenements.recupereEvenement(TestRealise);
        expect(evenement!.region).toBeUndefined();
      });

      it('accepte un secteur avec une valeur "nulle"', async () => {
        const reponse = await requeteAvecDonneeIncorrecte({
          secteur: null,
        });

        expect(reponse.status).toBe(HttpStatusCode.Created);
        const evenement = busEvenements.recupereEvenement(TestRealise);
        expect(evenement!.secteur).toBeUndefined();
      });

      it("accepte une taille d'organisation avec une valeur 'nulle'", async () => {
        const reponse = await requeteAvecDonneeIncorrecte({
          tailleOrganisation: null,
        });

        expect(reponse.status).toBe(HttpStatusCode.Created);
        const evenement = busEvenements.recupereEvenement(TestRealise);
        expect(evenement!.tailleOrganisation).toBeUndefined();
      });

      it('valide la région', async () => {
        const reponse = await requeteAvecDonneeIncorrecte({
          region: 'UneRegionInconnue',
        });

        expect(reponse.status).toBe(HttpStatusCode.BadRequest);
        expect(reponse.body.fieldErrors.region[0]).toBe('Région invalide');
      });

      it('valide le secteur', async () => {
        const reponse = await requeteAvecDonneeIncorrecte({
          secteur: 'UnSecteurInconnu',
        });

        expect(reponse.status).toBe(HttpStatusCode.BadRequest);
        expect(reponse.body.fieldErrors.secteur[0]).toBe('Secteur invalide');
      });

      it("valide la taille d'organisation", async () => {
        const reponse = await requeteAvecDonneeIncorrecte({
          tailleOrganisation: 'UneTailleInconnue',
        });

        expect(reponse.status).toBe(HttpStatusCode.BadRequest);
        expect(reponse.body.fieldErrors.tailleOrganisation[0]).toBe("Taille d'organisation invalide");
      });

      describe('concernant les réponses', () => {
        it('valide que les réponses sont dans un objet', async () => {
          const reponse = await requeteAvecDonneeIncorrecte({
            reponses: ['pasUnObjet'],
          });

          expect(reponse.status).toBe(HttpStatusCode.BadRequest);
          expect(reponse.body.fieldErrors.reponses[0]).toBe('Les réponses doivent être dans un objet');
        });

        it('valide les clés de réponses', async () => {
          const reponse = await requeteAvecDonneeIncorrecte({
            reponses: { uneAutreClef: 1 },
          });

          expect(reponse.status).toBe(HttpStatusCode.BadRequest);
          expect(reponse.body.fieldErrors.reponses[0]).toBe('Les clés de réponse sont invalides');
        });

        it('valide les valeurs de reponses', async () => {
          const reponse = await requeteAvecDonneeIncorrecte({
            reponses: { ...donneesCorrectes.reponses, pilotage: 0 },
          });

          expect(reponse.status).toBe(HttpStatusCode.BadRequest);
          expect(reponse.body.fieldErrors.reponses[0]).toBe(
            'Les valeurs de réponses doivent être comprises entre 1 et 5'
          );
        });

        it('resiste aux réponses sous forme de tableau', async () => {
          const reponse = await requeteAvecDonneeIncorrecte({
            reponses: { ...donneesCorrectes.reponses, pilotage: [5] },
          });

          expect(reponse.status).toBe(HttpStatusCode.BadRequest);
          expect(reponse.body.fieldErrors.reponses[0]).toBe(
            'Les valeurs de réponses doivent être comprises entre 1 et 5'
          );
        });
      });
    });

    it("conserve le code de session de groupe s'il est présent", async () => {
      await request(serveur)
        .post('/api/resultats-test')
        .send({
          region: 'FR-NOR',
          secteur: 'J',
          tailleOrganisation: '51',
          reponses: {
            'prise-en-compte-risque': 2,
            pilotage: 3,
            budget: 5,
            'ressources-humaines': 3,
            'adoption-solutions': 2,
            posture: 3,
          },
          codeSessionGroupe: 'ABC2ED',
        });

      const resultatSauvegarde = (await entrepôtRésultatTestMaturité.tous())[0];

      expect(resultatSauvegarde.codeSessionGroupe).toBe('ABC2ED');
    });
  });

  describe('sur requête GET', () => {
    describe("si l'utilisateur est connecté", () => {
      let cookie: string;

      beforeEach(() => {
        cookie = encodeSession({
          email: jeanneDupont.email,
          token: 'token-jwt-ok',
        });
      });

      it('répond 200', async () => {
        const reponse = await request(serveur).get('/api/resultats-test').set('Cookie', [cookie]);

        expect(reponse.status).toBe(HttpStatusCode.Ok);
      });

      async function ajouteUnResultatDeTest(id: string, utilisateur: Utilisateur) {
        const resultatDunUtilisateur = await unRésultatDeTestDeMaturité().pour(utilisateur).avecId(id).construis();
        await entrepôtRésultatTestMaturité.ajoute(resultatDunUtilisateur);
      }

      it('renvoie les résultats de test', async () => {
        await ajouteUnResultatDeTest('test-id-1', jeanneDupont);
        await ajouteUnResultatDeTest('test-id-2', jeanneDupont);

        const reponse = await request(serveur).get('/api/resultats-test').set('Cookie', [cookie]);

        expect(reponse.body).toHaveLength(2);
        expect(reponse.body[0].id).toBe('test-id-1');
        expect(reponse.body[1].id).toBe('test-id-2');
      });

      it("renvoie uniquement les résultats de test de l'utilisateur courant", async () => {
        await ajouteUnResultatDeTest('test-id-3', hectorDurant);

        const reponse = await request(serveur).get('/api/resultats-test').set('Cookie', [cookie]);

        expect(reponse.body).toHaveLength(0);
      });

      it("ne renvoie pas l'utilisateur", async () => {
        await ajouteUnResultatDeTest('test-id-1', jeanneDupont);

        const reponse = await request(serveur).get('/api/resultats-test').set('Cookie', [cookie]);

        expect(reponse.body[0].utilisateur).toBeUndefined();
      });

      it('renvoie les informations nécessaires du test', async () => {
        const testDeJeanne = new RésultatTestMaturité({
          secteur: 'A',
          region: 'FR-NOR',
          id: 'test-id-1',
          reponses: {
            pilotage: 5,
            budget: 5,
            'prise-en-compte-risque': 5,
            'ressources-humaines': 5,
            'adoption-solutions': 5,
            posture: 5,
          },
          tailleOrganisation: '01',
          dateRealisation: new Date(2025, 8, 11),
        });
        await testDeJeanne.revendiquePropriete(jeanneDupont, fauxAdaptateurRechercheEntreprise);
        await entrepôtRésultatTestMaturité.ajoute(testDeJeanne);

        const reponse = await request(serveur).get('/api/resultats-test').set('Cookie', [cookie]);

        const resultatTest = reponse.body[0];
        expect(resultatTest.niveau).toBe('optimal');
        expect(new Date(resultatTest.dateRealisation).getTime()).toBe(new Date(2025, 8, 11).getTime());
        expect(resultatTest.reponses).toEqual({
          pilotage: 5,
          budget: 5,
          'prise-en-compte-risque': 5,
          'ressources-humaines': 5,
          'adoption-solutions': 5,
          posture: 5,
        });
      });
    });

    describe("si l'utilisateur n'est pas connecté", () => {
      it('répond 401', async () => {
        const reponse = await request(serveur).get('/api/resultats-test');

        expect(reponse.status).toBe(HttpStatusCode.Unauthorized);
      });
    });
  });
});
