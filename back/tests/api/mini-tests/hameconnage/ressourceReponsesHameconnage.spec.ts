import { Express } from 'express';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

import { NOMBRE_DE_MAILS_HAMEÇONNAGE } from '@metier/mini-tests/hameconnage/hameconnage.js';
import { creeServeur } from '@api/msc/index.js';
import { TestHameçonnageRéponseSoumise } from '@bus/evenements/testHameconnageReponseSoumise.js';
import { TestHameçonnageTerminé } from '@bus/evenements/testHameconnageTermine.js';

import { fabriqueBusPourLesTests, MockBusEvenement } from '../../../bus/busPourLesTests.js';
import { EntrepôtRésultatTestHameçonnageMémoire } from '../../../persistance/entrepotResultatTestHameconnageMemoire.js';
import { EntrepotUtilisateurMemoire } from '../../../persistance/entrepotUtilisateurMemoire.js';
import { encodeSession } from '../../cookie.js';
import { configurationDeTestDuServeur, fauxRapporteur } from '../../fauxObjets.js';
import { jeanneDupont } from '../../objetsPretsALEmploi.js';

describe('La ressource des réponses au mini test hameçonnage', () => {
  let serveur: Express;
  let busÉvénements: MockBusEvenement;
  let entrepôtRésultatTestHameçonnage: EntrepôtRésultatTestHameçonnageMémoire;

  beforeEach(async () => {
    busÉvénements = fabriqueBusPourLesTests(fauxRapporteur);
    entrepôtRésultatTestHameçonnage = new EntrepôtRésultatTestHameçonnageMémoire();
    const entrepotUtilisateur = new EntrepotUtilisateurMemoire();
    await entrepotUtilisateur.ajoute(jeanneDupont);

    serveur = creeServeur({
      ...configurationDeTestDuServeur,
      busEvenements: busÉvénements,
      entrepôtRésultatTestHameçonnage,
      entrepotUtilisateur,
    });
  });

  describe('sur une requête POST', () => {
    const corpsValide = {
      idCorrélation: '01a19bd7-6c3f-7592-9c6c-d12de96cbef1',
      idMail: 'ENEDIS',
      réponse: 'bonne',
      numéroRéponse: 1,
      score: '5/9',
    };

    it("répond une 400 si la charge utile n'est pas valide", async () => {
      const réponse = await request(serveur)
        .post('/api/mini-tests/hameconnage/reponses')
        .send({ ...corpsValide, idMail: 'INCORRECT', réponse: 'non' });

      expect(réponse.status).toBe(HttpStatusCode.BadRequest);
    });

    it("répond un 400 si le numéroRéponse n'est pas valide", async () => {
      const réponse = await request(serveur)
        .post('/api/mini-tests/hameconnage/reponses')
        .send({ ...corpsValide, numéroRéponse: 12 });

      expect(réponse.status).toBe(HttpStatusCode.BadRequest);
    });

    it('répond un 400 si le score est trop long', async () => {
      const réponse = await request(serveur)
        .post('/api/mini-tests/hameconnage/reponses')
        .send({ ...corpsValide, numéroRéponse: NOMBRE_DE_MAILS_HAMEÇONNAGE, score: '50/9' });

      expect(réponse.status).toBe(HttpStatusCode.BadRequest);
    });

    it('répond un 201', async () => {
      const réponse = await request(serveur).post('/api/mini-tests/hameconnage/reponses').send(corpsValide);

      expect(réponse.status).toBe(HttpStatusCode.Created);
    });

    it("retourne l'identifiant du résultat entreposé à la dernière réponse", async () => {
      const réponse = await request(serveur)
        .post('/api/mini-tests/hameconnage/reponses')
        .send({ ...corpsValide, numéroRéponse: NOMBRE_DE_MAILS_HAMEÇONNAGE });

      const [résultatEntreposé] = await entrepôtRésultatTestHameçonnage.tous();
      expect(réponse.body).toEqual({ id: résultatEntreposé.id });
    });

    it("ne retourne pas d'identifiant si la réponse n'est pas la dernière", async () => {
      const réponse = await request(serveur).post('/api/mini-tests/hameconnage/reponses').send(corpsValide);

      expect(réponse.body).toEqual({});
    });

    it('confie l’évaluation de la réponse à l’évaluateur', async () => {
      await request(serveur).post('/api/mini-tests/hameconnage/reponses').send(corpsValide);

      const événement = busÉvénements.recupereEvenement(TestHameçonnageRéponseSoumise);
      expect(événement?.idCorrélation).toBe('01a19bd7-6c3f-7592-9c6c-d12de96cbef1');
      expect(événement?.idMail).toBe('ENEDIS');
      expect(événement?.réponseCorrecte).toBe(true);
    });

    it('transmet l’utilisateur connecté et le score à l’évaluateur à la dernière réponse', async () => {
      const cookie = encodeSession({ email: jeanneDupont.email, token: 'token' });

      await request(serveur)
        .post('/api/mini-tests/hameconnage/reponses')
        .set('Cookie', [cookie])
        .send({ ...corpsValide, numéroRéponse: NOMBRE_DE_MAILS_HAMEÇONNAGE });

      expect(busÉvénements.recupereEvenement(TestHameçonnageTerminé)?.email).toBe(jeanneDupont.email);
      expect(await entrepôtRésultatTestHameçonnage.taille()).toBe(1);
      expect((await entrepôtRésultatTestHameçonnage.tous())[0].score).toBe('5/9');
    });
  });
});
