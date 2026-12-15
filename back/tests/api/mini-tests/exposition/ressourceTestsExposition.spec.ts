import { Express } from 'express';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

import { EntrepotUtilisateur } from '@metier/entrepotUtilisateur.js';
import { creeServeur } from '@api/msc/index.js';
import { TestExpositionRéalisé } from '@bus/evenements/TestExpositionRealise.js';

import { MockBusEvenement } from '../../../bus/busPourLesTests.js';
import { EntrepôtRésultatTestExpositionMémoire } from '../../../persistance/entrepotResultatTestExpositionMemoire.js';
import { EntrepotUtilisateurMemoire } from '../../../persistance/entrepotUtilisateurMemoire.js';
import { encodeSession } from '../../cookie.js';
import { configurationDeTestDuServeur, fauxRapporteur } from '../../fauxObjets.js';
import { jeanneDupont } from '../../objetsPretsALEmploi.js';

describe('La ressource des tests d’exposition', () => {
  let serveur: Express;
  let busEvenements: MockBusEvenement;
  let entrepotUtilisateur: EntrepotUtilisateur;
  let entrepôtRésultatTestExposition: EntrepôtRésultatTestExpositionMémoire;
  const corpsParDéfaut = { typeOrganisation: 'collectivite', secteur: 'sante', facteursAggravant: [] };

  beforeEach(async () => {
    busEvenements = new MockBusEvenement(fauxRapporteur);
    entrepôtRésultatTestExposition = new EntrepôtRésultatTestExpositionMémoire();
    entrepotUtilisateur = new EntrepotUtilisateurMemoire();
    await entrepotUtilisateur.ajoute(jeanneDupont);
    serveur = creeServeur({
      ...configurationDeTestDuServeur,
      busEvenements,
      entrepôtRésultatTestExposition,
      entrepotUtilisateur,
    });
  });

  describe('sur requête POST', () => {
    it('répond 201', async () => {
      const réponse = await request(serveur).post('/api/mini-tests/exposition/tests').send(corpsParDéfaut);

      expect(réponse.status).toBe(HttpStatusCode.Created);
    });

    it("retourne l'identifiant du résultat entreposé", async () => {
      const réponse = await request(serveur).post('/api/mini-tests/exposition/tests').send(corpsParDéfaut);

      const [résultatEntreposé] = await entrepôtRésultatTestExposition.tous();
      expect(réponse.body).toEqual({ id: résultatEntreposé.id });
    });

    it('émet un événement sur le bus', async () => {
      await request(serveur).post('/api/mini-tests/exposition/tests').send(corpsParDéfaut);

      expect(busEvenements.aRecuUnEvenement(TestExpositionRéalisé)).toBeTruthy();
    });

    it('trace les réponses', async () => {
      await request(serveur)
        .post('/api/mini-tests/exposition/tests')
        .send({
          typeOrganisation: 'association',
          secteur: 'energie',
          facteursAggravant: ['subco', 'rd'],
        });

      const événement = busEvenements.recupereEvenement(TestExpositionRéalisé);
      expect(événement).toBeDefined();
      expect(événement).toEqual({
        typeOrganisation: 'association',
        secteur: 'energie',
        facteursAggravant: ['subco', 'rd'],
        idResultatTest: expect.any(String),
        email: undefined,
        codeRegion: undefined,
        codeSecteur: undefined,
        codeTrancheEffectif: undefined,
      });
    });

    it('accepte une requête sans secteur', async () => {
      const réponse = await request(serveur)
        .post('/api/mini-tests/exposition/tests')
        .send({ typeOrganisation: 'collectivite', facteursAggravant: [] });

      expect(réponse.status).toBe(HttpStatusCode.Created);
      expect(busEvenements.recupereEvenement(TestExpositionRéalisé)?.secteur).toBeUndefined();
    });

    describe('venant d’un utilisateur connu', () => {
      let cookie: string;

      beforeEach(() => {
        cookie = encodeSession({ email: jeanneDupont.email, token: 'valide' });
      });

      it('enrichit l’événement avec les données utilisateur', async () => {
        await request(serveur).post('/api/mini-tests/exposition/tests').set('Cookie', [cookie]).send(corpsParDéfaut);

        const événement = busEvenements.recupereEvenement(TestExpositionRéalisé);
        expect(événement?.email).toBe('jeanne.dupont@user.com');
        expect(événement?.codeSecteur).toBe('A');
        expect(événement?.codeRegion).toBe('FR-971');
        expect(événement?.codeTrancheEffectif).toBe('11');
      });

      it('entrepose la réalisation du test avec sa date', async () => {
        await request(serveur).post('/api/mini-tests/exposition/tests').set('Cookie', [cookie]).send(corpsParDéfaut);

        const résultats = await entrepôtRésultatTestExposition.tous();
        expect(résultats).toHaveLength(1);
        expect(résultats[0].utilisateur?.email).toBe(jeanneDupont.email);
        expect(résultats[0].dateRealisation).toBeInstanceOf(Date);
      });
    });

    describe('répond un 400', () => {
      it('si un type d’organisation est inconnu', async () => {
        const reponse = await request(serveur).post('/api/mini-tests/exposition/tests').send({
          typeOrganisation: 'inconnu',
          secteur: 'energie',
          facteursAggravant: [],
        });

        expect(reponse.status).toBe(HttpStatusCode.BadRequest);
      });

      it('si un secteur est inconnu', async () => {
        const reponse = await request(serveur).post('/api/mini-tests/exposition/tests').send({
          typeOrganisation: 'grand-groupe',
          secteur: 'inconnu',
          facteursAggravant: [],
        });

        expect(reponse.status).toBe(HttpStatusCode.BadRequest);
      });

      it('si un facteur aggravant est inconnu', async () => {
        const reponse = await request(serveur)
          .post('/api/mini-tests/exposition/tests')
          .send({
            typeOrganisation: 'grand-groupe',
            secteur: 'sante',
            facteursAggravant: ['inconnu'],
          });

        expect(reponse.status).toBe(HttpStatusCode.BadRequest);
      });
    });
  });
});
