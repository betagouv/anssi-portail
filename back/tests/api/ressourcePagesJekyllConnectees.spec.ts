import { Express } from 'express';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

import { Parcours } from '@metier/parcours.js';
import { fabriquePublieMesureConsultée } from '@api/middlewares/publieMesureConsultee.js';
import { creeServeur } from '@api/msc/index.js';
import { MesureConsultee } from '@bus/evenements/mesureConsultee.js';

import { fabriqueBusPourLesTests, MockBusEvenement } from '../bus/busPourLesTests.js';
import { EntrepotUtilisateurMemoire } from '../persistance/entrepotUtilisateurMemoire.js';
import { encodeSession } from './cookie.js';
import { configurationDeTestDuServeur, fauxGestionnaireRequêtesComplémentaires, fauxRapporteur } from './fauxObjets.js';
import { jeanneDupont } from './objetsPretsALEmploi.js';

describe("La ressource d'une page Jekyll connectée", () => {
  let serveur: Express;
  let busEvenements: MockBusEvenement;
  let entrepotUtilisateur: EntrepotUtilisateurMemoire;

  beforeEach(() => {
    entrepotUtilisateur = new EntrepotUtilisateurMemoire();

    busEvenements = fabriqueBusPourLesTests(fauxRapporteur);
    serveur = creeServeur({
      ...configurationDeTestDuServeur,
      busEvenements,
      entrepotUtilisateur,
    });
  });

  describe('sur demande de la page', () => {
    it('redirige un visiteur anonyme vers la connexion', async () => {
      const reponse = await request(serveur).get('/favoris');

      expect(reponse.status).toBe(HttpStatusCode.Found);
      expect(reponse.headers.location).toBe('/connexion?urlRedirection=%2Ffavoris');
    });

    it("affecte le parcours de l'utilisateur", async () => {
      await entrepotUtilisateur.ajoute(jeanneDupont);
      const cookie = encodeSession({ email: jeanneDupont.email, token: 'valide' });
      let parcoursAppellé = '';
      serveur = creeServeur({
        ...configurationDeTestDuServeur,
        busEvenements,
        entrepotUtilisateur,
        gestionnairesRequêtesComplémentaires: {
          ...fauxGestionnaireRequêtesComplémentaires,
          attributionParcours: (parcours: Parcours) => async (_requête, _réponse, suite) => {
            parcoursAppellé = parcours;
            suite();
          },
        },
      });

      await request(serveur).get('/parcours-complet').set('Cookie', [cookie]);

      expect(parcoursAppellé).toBe('complet');
    });
  });

  describe("sur demande d'une mesure", () => {
    it("trace la visite lorsque qu'un utilisateur est connecté", async () => {
      await entrepotUtilisateur.ajoute(jeanneDupont);
      const cookie = encodeSession({ email: jeanneDupont.email, token: 'valide' });
      serveur = creeServeur({
        ...configurationDeTestDuServeur,
        busEvenements,
        entrepotUtilisateur,
        gestionnairesRequêtesComplémentaires: {
          ...fauxGestionnaireRequêtesComplémentaires,
          publieMesureConsultée: fabriquePublieMesureConsultée({ busEvenements }),
        },
      });
      const reponse = await request(serveur).get('/mesures/AUTH.5').set('Cookie', [cookie]);

      expect(reponse.status).toBe(HttpStatusCode.Ok);
      busEvenements.aRecuUnEvenement(MesureConsultee);
      const evenement = busEvenements.recupereEvenement(MesureConsultee);
      expect(evenement!.idMesure).toBe('AUTH.5');
      expect(evenement!.email).toBe('jeanne.dupont@user.com');
    });

    it("ne trace pas la visite d'une mesure mal nommée", async () => {
      await entrepotUtilisateur.ajoute(jeanneDupont);
      const cookie = encodeSession({ email: jeanneDupont.email, token: 'valide' });

      const reponse = await request(serveur).get('/mesures/auth5').set('Cookie', [cookie]);

      expect(reponse.status).toBe(HttpStatusCode.Ok);
      busEvenements.naPasRecuDEvenement(MesureConsultee);
    });
  });
});
