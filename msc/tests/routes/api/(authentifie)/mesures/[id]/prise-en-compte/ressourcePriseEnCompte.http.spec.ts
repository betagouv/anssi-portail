import type { Server } from 'node:http';
import { creeServeur } from '@api/msc/index.js';
import { fabriqueBusPourLesTests, MockBusEvenement } from '#tests/support/bus/busPourLesTests';
import { mesureDeTest } from '#tests/support/constructeurs/constructeurDeMesure';
import { ConstructeurDeModule } from '#tests/support/constructeurs/constructeurDeModule';
import { utilisateurDeTest } from '#tests/support/constructeurs/constructeurDUtilisateur';
import { encodeSession } from '#tests/support/cookie';
import { configurationDeTestDuServeur, fauxRapporteur } from '#tests/support/fauxObjets';
import { mesureAuthentA2Etapes } from '#tests/support/objetsPretsALEmploi';
import { EntrepotMesureMemoire } from '#tests/support/persistance/entrepotMesureMemoire';
import { EntrepôtModuleMémoire } from '#tests/support/persistance/entrepotModuleMemoire';
import { EntrepotPriseEnCompteMemoire } from '#tests/support/persistance/entrepotPriseEnCompteMemoire';
import { EntrepotUtilisateurMemoire } from '#tests/support/persistance/entrepotUtilisateurMemoire';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

import { EntrepotUtilisateur } from '@metier/entrepotUtilisateur.js';
import { Module } from '@metier/module.js';
import { Parcours } from '@metier/parcours.js';
import { Utilisateur } from '@metier/utilisateur.js';
import { MesurePriseEnCompte } from '@bus/evenements/mesurePriseEnCompte.js';

describe("La ressource de prise en compte d'une mesure", () => {
  let serveur: Server;
  const requête = () => request.agent(serveur).set('Host', 'msc.test').set('Origin', 'http://msc.test');
  let entrepotPriseEnCompte: EntrepotPriseEnCompteMemoire;
  let entrepotMesure: EntrepotMesureMemoire;
  let entrepôtModule: EntrepôtModuleMémoire;
  let entrepotUtilisateur: EntrepotUtilisateur;
  let busEvenements: MockBusEvenement;
  let utilisateurParcours: Utilisateur;
  let cookie: string;

  beforeEach(() => {
    entrepotPriseEnCompte = new EntrepotPriseEnCompteMemoire();
    entrepotMesure = new EntrepotMesureMemoire();
    entrepotUtilisateur = new EntrepotUtilisateurMemoire();
    entrepôtModule = new EntrepôtModuleMémoire();
    busEvenements = fabriqueBusPourLesTests(fauxRapporteur);
    serveur = creeServeur({
      ...configurationDeTestDuServeur,
      entrepotPriseEnCompte,
      entrepotMesure,
      entrepôtModule,
      entrepotUtilisateur,
      busEvenements,
    });
    utilisateurParcours = utilisateurDeTest().avecLEmail('utilisateur@mail.com').avecLeParcours('allégé').construis();
    cookie = encodeSession({ email: utilisateurParcours.email, token: 'valide' });
  });

  describe('sur une requête PUT', () => {
    describe("d'un utilisateur anonyme", () => {
      it('réponds 401', async () => {
        const reponse = await requête().put('/api/mesures/AUTH.5/prise-en-compte');

        expect(reponse.status).toBe(HttpStatusCode.Unauthorized);
      });
    });

    describe("d'un utilisateur connecté", () => {
      const mesure = mesureAuthentA2Etapes();
      let module: Module;

      const putPriseEnCompteConnecte = () => requête().put('/api/mesures/AUTH.5/prise-en-compte').set('Cookie', cookie);

      beforeEach(async () => {
        module = new ConstructeurDeModule().construis();
        module.mesures = [mesure];
        await entrepotMesure.ajoute(mesure);
        await entrepôtModule.ajoute(module);
        await entrepotUtilisateur.ajoute(utilisateurParcours);
      });

      it('réponds 201', async () => {
        const reponse = await putPriseEnCompteConnecte();

        expect(reponse.status).toBe(HttpStatusCode.Created);
      });

      it('renvoie le nouvel état du module', async () => {
        const { body } = await putPriseEnCompteConnecte();

        expect(body.badgeCyberdépartDebloqué).toBe(false);
        expect(body.moduleTerminé).toBe(true);
        expect(body.parcoursCompletTerminé).toBe(true);
      });

      it('conserve le total lors de la répétition d’une prise en compte', async () => {
        await putPriseEnCompteConnecte();
        const { body } = await putPriseEnCompteConnecte();
        expect(body.nombreTotalMesuresPrisesEnCompte).toBe(1);
      });

      it('compte aussi les mesures prises en compte dans les autres modules', async () => {
        utilisateurParcours.mesuresPrisesEnCompte = [mesureDeTest().avecLId('AUTRE.1').construis()];
        const { body } = await putPriseEnCompteConnecte();
        expect(body.nombreTotalMesuresPrisesEnCompte).toBe(2);
      });

      it('ajoute une prise en compte', async () => {
        await putPriseEnCompteConnecte();

        const priseEnComptePersistee = await entrepotPriseEnCompte.pour(utilisateurParcours, mesure);
        expect(priseEnComptePersistee).toBeDefined();
      });

      it("réponds 404 si la mesure n'existe pas", async () => {
        const reponse = await requête().put('/api/mesures/mesureinconnue/prise-en-compte').set('Cookie', cookie);

        expect(reponse.status).toBe(HttpStatusCode.NotFound);
      });

      it('publie un événement de prise en compte', async () => {
        const mesureAuth1 = mesureDeTest().avecLId('AUTH.1').avecLOrdre(1).construis();
        const mesureAuth20 = mesureDeTest().avecLId('AUTH.20').avecLOrdre(20).construis();
        await entrepotMesure.ajoute(mesureAuth1);
        await entrepotMesure.ajoute(mesureAuth20);
        module.mesures.push(mesureAuth1, mesureAuth20);

        await putPriseEnCompteConnecte();

        busEvenements.aRecuUnEvenement(MesurePriseEnCompte);
        const evenement = busEvenements.recupereEvenement(MesurePriseEnCompte);
        expect(evenement!.idMesure).toBe('AUTH.5');
        expect(evenement!.email).toBe('utilisateur@mail.com');
        expect(evenement!.nombreDeMesures).toBe(3);
        expect(evenement!.position).toBe(2);
        expect(evenement?.parcours).toBe('allégé');
      });

      it('ne compte pas les mesures des autres modules dans l’événement', async () => {
        const nouveauModule = new ConstructeurDeModule().avecLId(2).avecLeNom('Nouveau module').construis();
        const nouvelleMesure = mesureDeTest().construis();
        await entrepôtModule.ajoute(nouveauModule);
        await entrepotMesure.ajoute(nouvelleMesure);

        await putPriseEnCompteConnecte();

        const evenement = busEvenements.recupereEvenement(MesurePriseEnCompte);
        expect(evenement!.nombreDeMesures).toBe(1);
      });

      it("mets à jour le parcours de l'utilisateur", async () => {
        let nouveauParcours: Parcours | null | undefined = null;
        entrepotUtilisateur.metsAJour = async (utilisateur: Utilisateur) => {
          nouveauParcours = utilisateur.parcoursActuel();
        };
        await requête().put('/api/mesures/AUTH.5/prise-en-compte').set('Cookie', cookie);

        expect(nouveauParcours).toBe('complet');
      });
    });
  });
});
