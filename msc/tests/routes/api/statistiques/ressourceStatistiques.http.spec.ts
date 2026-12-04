import type { Server } from 'node:http';
import { creeServeur } from '@api/msc/index.js';
import { configurationDeTestDuServeur } from '#tests/support/fauxObjets';
import { ResultatTestMaturiteCreateur } from '#tests/support/metier/mini-tests/maturite-cyber/ResultatTestMaturiteCreateur';
import { hectorDurant, jeanneDupont } from '#tests/support/objetsPretsALEmploi';
import { EntrepôtRésultatTestMaturitéMémoire } from '#tests/support/persistance/entrepotResultatTestMaturiteMemoire';
import { EntrepotUtilisateurMemoire } from '#tests/support/persistance/entrepotUtilisateurMemoire';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

import { AdaptateurStatistiqueParcours } from '@metier/adaptateurStatistiqueParcours.js';
import { EntrepotUtilisateur } from '@metier/entrepotUtilisateur.js';
import { AdaptateurStatistiqueMiniTests } from '@metier/mini-tests/adaptateurStatistiqueMiniTests.js';
import { EntrepôtRésultatTestMaturité } from '@metier/mini-tests/maturite-cyber/entrepotResultatTestMaturite.js';
import { Statistiques } from '@metier/statistiques.js';
import { AdaptateurMonAideCyber } from '@infra/adaptateurMonAideCyber.js';
import { AdaptateurStatistiqueMiniTestsMémoire } from '@infra/adaptateurStatistiqueMiniTestsMemoire.js';
import { AdaptateurStatistiqueParcoursMémoire } from '@infra/adaptateurStatistiqueParcoursMemoire.js';

describe('La ressource Statistiques', () => {
  describe('sur demande GET', () => {
    let serveur: Server;
    let entrepotUtilisateur: EntrepotUtilisateur;
    let entrepôtRésultatTestMaturité: EntrepôtRésultatTestMaturité;
    let adaptateurStatistiqueMiniTests: AdaptateurStatistiqueMiniTests;
    let adaptateurStatistiqueParcours: AdaptateurStatistiqueParcours;
    let monAideCyber: AdaptateurMonAideCyber;
    let statistiquesParDéfaut: Statistiques['miniTests'];

    beforeEach(() => {
      entrepotUtilisateur = new EntrepotUtilisateurMemoire();
      entrepôtRésultatTestMaturité = new EntrepôtRésultatTestMaturitéMémoire();
      adaptateurStatistiqueMiniTests = new AdaptateurStatistiqueMiniTestsMémoire();
      adaptateurStatistiqueParcours = new AdaptateurStatistiqueParcoursMémoire();
      monAideCyber = {
        creeDemandeAide: async () => {},
      };
      serveur = creeServeur({
        ...configurationDeTestDuServeur,
        entrepotUtilisateur,
        entrepôtRésultatTestMaturité,
        adaptateurStatistiqueMiniTests,
        adaptateurStatistiqueParcours,
        adaptateurMonAideCyber: monAideCyber,
      });

      statistiquesParDéfaut = {
        exposition: 0,
        vraiFaux: 0,
        reflexesCyber: 0,
        hameconnage: 0,
      };
    });

    it('renvoie 200', async () => {
      const reponse = await request(serveur).get('/api/statistiques');

      expect(reponse.status).toBe(HttpStatusCode.Ok);
    });

    it("renvoie le nombre d'utilisateur inscrits", async () => {
      await entrepotUtilisateur.ajoute(jeanneDupont);
      await entrepotUtilisateur.ajoute(hectorDurant);

      const reponse = await request(serveur).get('/api/statistiques');

      expect(reponse.body.utilisateursInscrits).toBe(2);
    });

    it('renvoie le nombre de tests de maturité', async () => {
      await new ResultatTestMaturiteCreateur().dansEntrepot(entrepôtRésultatTestMaturité).creePlusieurs(3);

      const reponse = await request(serveur).get('/api/statistiques');

      expect(reponse.body.testsMaturite.total).toBe(3);
    });

    it('renvoie le dernier nombre de diagnostics cyber connu', async () => {
      serveur = creeServeur({
        ...configurationDeTestDuServeur,
        adaptateurObservatoireMAC: {
          dernierNombreDeDiagnostics: async () => ({ total: 1234, date: new Date('2026-11-30') }),
        },
      });

      const reponse = await request(serveur).get('/api/statistiques');

      expect(reponse.body.diagnosticsCyber).toBe(1234);
    });

    it("renvoie zéro diagnostic cyber lorsqu'aucun nombre n'est connu", async () => {
      serveur = creeServeur({
        ...configurationDeTestDuServeur,
        adaptateurObservatoireMAC: { dernierNombreDeDiagnostics: async () => null },
      });

      const reponse = await request(serveur).get('/api/statistiques');

      expect(reponse.body.diagnosticsCyber).toBe(0);
    });

    it('renvoie la satisfaction utilisateur', async () => {
      const reponse = await request(serveur).get('/api/statistiques');

      expect(Number.isInteger(reponse.body.satisfactionUtilisateur)).toBe(true);
    });

    it('renvoie les niveaux de maturité', async () => {
      const createur = new ResultatTestMaturiteCreateur().dansEntrepot(entrepôtRésultatTestMaturité);
      await createur.deNiveau('insuffisant').creePlusieurs(1);
      await createur.deNiveau('emergent').creePlusieurs(2);
      await createur.deNiveau('intermediaire').creePlusieurs(3);
      await createur.deNiveau('confirme').creePlusieurs(4);
      await createur.deNiveau('optimal').creePlusieurs(5);

      const reponse = await request(serveur).get('/api/statistiques');

      expect(reponse.body.testsMaturite.parNiveau).toEqual({
        insuffisant: 1,
        emergent: 2,
        intermediaire: 3,
        confirme: 4,
        optimal: 5,
      });
    });

    it('renvoie le nombres de tests vrai-faux réalisés', async () => {
      adaptateurStatistiqueMiniTests.nombreDeMiniTestsRéalisés = async () => ({
        ...statistiquesParDéfaut,
        vraiFaux: 10,
      });

      const reponse = await request(serveur).get('/api/statistiques');

      expect(reponse.body.miniTests.vraiFaux).toEqual(10);
    });

    it('renvoie le nombres de tests exposition réalisés', async () => {
      adaptateurStatistiqueMiniTests.nombreDeMiniTestsRéalisés = async () => ({
        ...statistiquesParDéfaut,
        exposition: 20,
      });

      const reponse = await request(serveur).get('/api/statistiques');

      expect(reponse.body.miniTests.exposition).toEqual(20);
    });

    it('renvoie le nombres de parcours de sécurisation démarrés', async () => {
      adaptateurStatistiqueParcours.nombreDeParcoursDémarrés = async () => 12;

      const reponse = await request(serveur).get('/api/statistiques');

      expect(reponse.body.parcoursSécurisation.nombreDémarrés).toEqual(12);
    });
  });
});
