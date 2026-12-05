import { fabriqueAttributionParcours } from '#server/application/navigation/attributionParcours';
import { fabriqueBusPourLesTests, MockBusEvenement } from '#tests/support/bus/busPourLesTests';
import { ConstructeurDUtilisateur } from '#tests/support/constructeurs/constructeurDUtilisateur';
import { fauxRapporteur } from '#tests/support/fauxObjets';
import { EntrepotUtilisateurMemoire } from '#tests/support/persistance/entrepotUtilisateurMemoire';
import { beforeEach, describe, expect, it } from 'vitest';

import { Utilisateur } from '@metier/utilisateur.js';
import { ParcoursChangé } from '@bus/evenements/parcoursChange.js';
import { ParcoursRejoint } from '@bus/evenements/parcoursRejoint.js';

describe("Le middleware d'attribution de parcours", () => {
  let busEvenements: MockBusEvenement;
  let entrepotUtilisateur: EntrepotUtilisateurMemoire;
  let attributionParcours: ReturnType<typeof fabriqueAttributionParcours>;
  let utilisateur: Utilisateur;

  beforeEach(() => {
    entrepotUtilisateur = new EntrepotUtilisateurMemoire();
    busEvenements = fabriqueBusPourLesTests(fauxRapporteur);
    attributionParcours = fabriqueAttributionParcours({ entrepotUtilisateur, busEvenements });
  });

  describe("lorsque l'utilisateur n'a pas de parcours", () => {
    beforeEach(async () => {
      utilisateur = new ConstructeurDUtilisateur().avecLEmail('chuck@yopmail.com').construis();
      await entrepotUtilisateur.ajoute(utilisateur);
    });

    describe('le rattache à un parcours', () => {
      it('en se basant sur le chemin visité', async () => {
        await attributionParcours('complet')(
          new URL(
            'http://localhost/modules/1?mtm_campaign=campagne_2026_NA&pageSource=landing-parcours-securisation-bandeau'
          ),
          utilisateur
        );

        const utilisateurMitÀJour = await entrepotUtilisateur.parEmailHache(utilisateur.emailHache());

        const evenement = busEvenements.recupereEvenement(ParcoursRejoint);
        expect(utilisateurMitÀJour?.parcoursActuel()).toBe('complet');
        expect(evenement?.email).toBe('chuck@yopmail.com');
        expect(evenement?.parcours).toBe('complet');
        expect(evenement?.motif).toBe('visite-page-module');
        expect(evenement?.suivi?.campagne).toBe('campagne_2026_NA');
        expect(evenement?.suivi?.source).toBe('landing-parcours-securisation-bandeau');
      });

      it('en se basant sur le paramètre parcoursCible en priorité', async () => {
        await attributionParcours('allégé')(
          new URL(
            'http://localhost/modules/1?pageSource=espace-connect%C3%A9-encart-pr%C3%A9sentation-parcours-complet&parcoursCible=complet'
          ),
          utilisateur
        );

        const utilisateurMitÀJour = await entrepotUtilisateur.parEmailHache(utilisateur.emailHache());

        const evenement = busEvenements.recupereEvenement(ParcoursRejoint);
        expect(utilisateurMitÀJour?.parcoursActuel()).toBe('complet');
        expect(evenement?.email).toBe('chuck@yopmail.com');
        expect(evenement?.parcours).toBe('complet');
        expect(evenement?.motif).toBe('visite-page-module');
        expect(evenement?.suivi?.source).toBe('espace-connecté-encart-présentation-parcours-complet');
      });
    });
  });

  describe("Lorsque l'utilisateur à déjà un parcours", () => {
    beforeEach(async () => {
      utilisateur = new ConstructeurDUtilisateur().avecLEmail('chuck@yopmail.com').avecLeParcours('allégé').construis();
      await entrepotUtilisateur.ajoute(utilisateur);
    });

    it("sait gérer l'absence de données de suivi", async () => {
      await attributionParcours('complet')(new URL('http://localhost/modules/1'), utilisateur);

      const evenement = busEvenements.recupereEvenement(ParcoursChangé);

      expect(evenement?.suivi).toBeUndefined();
    });

    it('le change de parcours', async () => {
      await attributionParcours('complet')(
        new URL(
          'http://localhost/modules/1?campagne=campagne_2026_NA&pageSource=landing-parcours-securisation-bandeau'
        ),
        utilisateur
      );

      const utilisateurMitÀJour = await entrepotUtilisateur.parEmailHache(utilisateur.emailHache());

      const evenement = busEvenements.recupereEvenement(ParcoursChangé);
      expect(utilisateurMitÀJour?.parcoursActuel()).toBe('complet');
      expect(evenement?.email).toBe('chuck@yopmail.com');
      expect(evenement?.parcours).toBe('complet');
      expect(evenement?.motif).toBe('visite-page-module');
      expect(evenement?.suivi?.campagne).toBe('campagne_2026_NA');
      expect(evenement?.suivi?.source).toBe('landing-parcours-securisation-bandeau');
    });
  });
});
