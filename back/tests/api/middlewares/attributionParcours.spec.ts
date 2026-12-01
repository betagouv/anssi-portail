import { Request, Response } from 'express';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { fabriqueAttributionParcours } from '@api/middlewares/attributionParcours.js';
import { ParcoursChangé } from '@bus/evenements/parcoursChange.js';
import { ParcoursRejoint } from '@bus/evenements/parcoursRejoint.js';

import { fabriqueBusPourLesTests, MockBusEvenement } from '../../bus/busPourLesTests.js';
import { EntrepotUtilisateurMemoire } from '../../persistance/entrepotUtilisateurMemoire.js';
import { fauxRapporteur } from '../fauxObjets.js';
import { ConstructeurDUtilisateur } from '../mesures/constructeurDUtilisateur.js';

describe("Le middleware d'attribution de parcours", () => {
  let busEvenements: MockBusEvenement;
  let entrepotUtilisateur: EntrepotUtilisateurMemoire;
  beforeEach(() => {
    entrepotUtilisateur = new EntrepotUtilisateurMemoire();

    busEvenements = fabriqueBusPourLesTests(fauxRapporteur);
  });
  describe("lorsque l'utilisateur n'a pas de parcours", () => {
    describe('le rattache à un parcours', () => {
      it('en se basant sur le chemin visité', async () => {
        const utilisateur = new ConstructeurDUtilisateur().avecLEmail('chuck@yopmail.com').construis();
        await entrepotUtilisateur.ajoute(utilisateur);
        const attributionParcours = fabriqueAttributionParcours({ entrepotUtilisateur, busEvenements });
        const suite = vi.fn();
        const requête = {
          originalUrl: '/',
          query: {
            mtm_campaign: 'campagne_2026_NA',
            pageSource: 'landing-parcours-securisation-bandeau',
          },
          utilisateur,
        } as Partial<Request>;

        await attributionParcours('complet')(requête as Request, {} as Response, suite);

        const utilisateurMitÀJour = await entrepotUtilisateur.parEmailHache(utilisateur.emailHache());

        const evenement = busEvenements.recupereEvenement(ParcoursRejoint);
        expect(utilisateurMitÀJour?.parcoursActuel()).toBe('complet');
        expect(evenement?.email).toBe('chuck@yopmail.com');
        expect(evenement?.parcours).toBe('complet');
        expect(evenement?.motif).toBe('visite-page-module');
        expect(evenement?.suivi?.campagne).toBe('campagne_2026_NA');
        expect(evenement?.suivi?.source).toBe('landing-parcours-securisation-bandeau');
        expect(suite).toHaveBeenCalledOnce();
      });

      it('en se basant sur le paramètre parcoursCible en priorité', async () => {
        const utilisateur = new ConstructeurDUtilisateur().avecLEmail('chuck@yopmail.com').construis();
        await entrepotUtilisateur.ajoute(utilisateur);
        const attributionParcours = fabriqueAttributionParcours({ entrepotUtilisateur, busEvenements });
        const suite = vi.fn();
        const requête = {
          originalUrl: '/',
          query: {
            pageSource: 'espace-connecté-encart-présentation-parcours-complet',
            parcoursCible: 'complet',
          },
          utilisateur,
        } as Partial<Request>;

        await attributionParcours('allégé')(requête as Request, {} as Response, suite);

        const utilisateurMitÀJour = await entrepotUtilisateur.parEmailHache(utilisateur.emailHache());

        const evenement = busEvenements.recupereEvenement(ParcoursRejoint);
        expect(utilisateurMitÀJour?.parcoursActuel()).toBe('complet');
        expect(evenement?.email).toBe('chuck@yopmail.com');
        expect(evenement?.parcours).toBe('complet');
        expect(evenement?.motif).toBe('visite-page-module');
        expect(evenement?.suivi?.source).toBe('espace-connecté-encart-présentation-parcours-complet');
        expect(suite).toHaveBeenCalledOnce();
      });
    });
  });

  describe("Lorsque l'utilisateur à déjà un parcours", () => {
    it("sait gérer l'absence de données de suivi", async () => {
      const utilisateur = new ConstructeurDUtilisateur()
        .avecLEmail('chuck@yopmail.com')
        .avecLeParcours('allégé')
        .construis();
      await entrepotUtilisateur.ajoute(utilisateur);
      const attributionParcours = fabriqueAttributionParcours({ entrepotUtilisateur, busEvenements });
      const requête = {
        originalUrl: '/',
        utilisateur,
        query: {},
      } as Partial<Request>;

      await attributionParcours('complet')(requête as Request, {} as Response, () => {});

      const evenement = busEvenements.recupereEvenement(ParcoursChangé);

      expect(evenement?.suivi).toBeUndefined();
    });
    it('le change de parcours', async () => {
      const utilisateur = new ConstructeurDUtilisateur()
        .avecLEmail('chuck@yopmail.com')
        .avecLeParcours('allégé')
        .construis();
      await entrepotUtilisateur.ajoute(utilisateur);
      const attributionParcours = fabriqueAttributionParcours({ entrepotUtilisateur, busEvenements });
      const suite = vi.fn();
      const requête = {
        originalUrl: '/',
        utilisateur,
        query: {
          campagne: 'campagne_2026_NA',
          pageSource: 'landing-parcours-securisation-bandeau',
        },
      } as Partial<Request>;

      await attributionParcours('complet')(requête as Request, {} as Response, suite);

      const utilisateurMitÀJour = await entrepotUtilisateur.parEmailHache(utilisateur.emailHache());

      const evenement = busEvenements.recupereEvenement(ParcoursChangé);
      expect(utilisateurMitÀJour?.parcoursActuel()).toBe('complet');
      expect(evenement?.email).toBe('chuck@yopmail.com');
      expect(evenement?.parcours).toBe('complet');
      expect(evenement?.motif).toBe('visite-page-module');
      expect(evenement?.suivi?.campagne).toBe('campagne_2026_NA');
      expect(evenement?.suivi?.source).toBe('landing-parcours-securisation-bandeau');
      expect(suite).toHaveBeenCalledOnce();
    });
  });
});
