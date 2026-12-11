import { Express } from 'express';
import jsonwebtoken from 'jsonwebtoken';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

import { ErreurChargementOrganisation } from '@metier/utilisateur.js';
import { AdaptateurJWT } from '@api/adaptateurJWT.js';
import { creeServeur } from '@api/msc/index.js';
import { CompteCree } from '@bus/evenements/compteCree.js';
import { AdaptateurRechercheEntreprise } from '@infra/adaptateurRechercheEntreprise.js';

import { fabriqueBusPourLesTests, MockBusEvenement } from '../bus/busPourLesTests.js';
import { EntrepotUtilisateurMemoire } from '../persistance/entrepotUtilisateurMemoire.js';
import { configurationDeTestDuServeur, fauxAdaptateurRechercheEntreprise, fauxRapporteur } from './fauxObjets.js';

const { JsonWebTokenError } = jsonwebtoken;

describe('La ressource utilisateur', () => {
  let serveur: Express;
  let entrepotUtilisateur: EntrepotUtilisateurMemoire;
  let adaptateurRechercheEntreprise: AdaptateurRechercheEntreprise;
  let adaptateurJWT: AdaptateurJWT;
  const donneesUtilisateur = {
    telephone: '0123456789',
    domainesSpecialite: ['RSSI'],
    siretEntite: '13000766900018',
    cguAcceptees: true,
    infolettreAcceptee: true,
    pixelDeSuiviAccepté: true,
    token:
      JSON.stringify({
        email: 'jeanne.dupont@user.com',
        prenom: 'Jeanne',
        nom: 'Dupont',
      }) + '-code',
  };
  let busEvenements: MockBusEvenement;

  beforeEach(() => {
    entrepotUtilisateur = new EntrepotUtilisateurMemoire();
    busEvenements = fabriqueBusPourLesTests(fauxRapporteur);
    adaptateurRechercheEntreprise = {
      ...fauxAdaptateurRechercheEntreprise,
      rechercheOrganisation: async (_: string, __: string | null) => undefined,
    };
    adaptateurJWT = {
      decode: (token) => JSON.parse(token.slice(0, -5)),
      genereToken: () => '',
    };

    serveur = creeServeur({
      ...configurationDeTestDuServeur,
      entrepotUtilisateur,
      busEvenements,
      adaptateurRechercheEntreprise,
      adaptateurJWT,
    });
  });

  describe('sur demande POST', () => {
    it('répond 201', async () => {
      const reponse = await request(serveur).post('/api/utilisateurs').send(donneesUtilisateur);

      expect(reponse.status).toBe(HttpStatusCode.Created);
    });

    it("répond 204 et ne republie pas l'événement si le compte existe déjà", async () => {
      await request(serveur).post('/api/utilisateurs').send(donneesUtilisateur).expect(HttpStatusCode.Created);

      await request(serveur).post('/api/utilisateurs').send(donneesUtilisateur).expect(HttpStatusCode.NoContent);

      expect(busEvenements.evenementsRecus.filter((événement) => événement instanceof CompteCree)).toHaveLength(1);
    });

    it("ajoute un utilisateur à l'entrepot", async () => {
      adaptateurRechercheEntreprise.rechercheOrganisation = async () => ({
        nom: '',
        departement: '',
        siret: '13000766900018',
        codeTrancheEffectif: '01',
        codeRegion: 'FR-ARA',
        codeSecteur: 'D',
        estAssociation: false,
        estCollectivite: false,
        codeActivite: '62.01Z',
      });

      await request(serveur).post('/api/utilisateurs').send(donneesUtilisateur);

      const jeanne = await entrepotUtilisateur.parEmailHache('jeanne.dupont@user.com-hache');
      expect(jeanne).toBeDefined();
      expect(jeanne?.email).toBe('jeanne.dupont@user.com');
      expect(jeanne?.prenom).toBe('Jeanne');
      expect(jeanne?.nom).toBe('Dupont');
      expect(jeanne?.telephone).toBe('0123456789');
      expect(jeanne?.domainesSpecialite).toEqual(['RSSI']);
      expect((await jeanne?.organisation())?.siret).toBe('13000766900018');
      expect(jeanne?.cguAcceptees).toBe(true);
      expect(jeanne?.infolettreAcceptee).toBe(true);
      expect(jeanne?.pixelDeSuiviAccepté).toBe(true);
    });

    it("renvoi une erreur en cas d'échec de la recherche d'organisation", async () => {
      entrepotUtilisateur.ajoute = async () => {
        throw new ErreurChargementOrganisation();
      };

      const réponse = await request(serveur).post('/api/utilisateurs').send(donneesUtilisateur);

      expect(réponse.statusCode).toEqual(HttpStatusCode.InternalServerError);
    });

    it("renvoi une erreur en cas d'échec d'ajout", async () => {
      entrepotUtilisateur.ajoute = async () => {
        throw new Error();
      };

      const réponse = await request(serveur).post('/api/utilisateurs').send(donneesUtilisateur);

      expect(réponse.statusCode).toEqual(HttpStatusCode.InternalServerError);
    });

    it('utilise le SIRET du token en priorité', async () => {
      adaptateurRechercheEntreprise.rechercheOrganisation = async (siret) => ({
        nom: '',
        departement: '',
        siret,
        codeTrancheEffectif: '01',
        codeRegion: 'FR-ARA',
        codeSecteur: 'D',
        estAssociation: false,
        estCollectivite: false,
        codeActivite: '62.01Z',
      });

      await request(serveur)
        .post('/api/utilisateurs')
        .send({
          ...donneesUtilisateur,
          token:
            JSON.stringify({
              email: 'jeanne.dupont@user.com',
              prenom: 'Jeanne',
              nom: 'Dupont',
              siret: '11223344556677',
            }) + '-code',
        });

      const jeanne = await entrepotUtilisateur.parEmailHache('jeanne.dupont@user.com-hache');

      expect((await jeanne?.organisation())?.siret).toBe('11223344556677');
    });

    describe('quand le SIRET du token est inexploitable', () => {
      const SIRET_SIEGE_ETRANGER = '91423521300016';
      const SIRET_ETABLISSEMENT_FRANCAIS = '91423521300032';
      const SIRET_AUTRE_ENTITE = '13000766900018';

      const tokenAvecSiret = (siret: string | null) =>
        JSON.stringify({ email: 'jeanne.dupont@user.com', prenom: 'Jeanne', nom: 'Dupont', siret }) + '-code';

      const organisationTrouvee = (siret: string) => ({
        nom: '',
        departement: '74',
        siret,
        codeTrancheEffectif: '01',
        codeRegion: 'FR-ARA',
        codeSecteur: 'D',
        estAssociation: false,
        estCollectivite: false,
        codeActivite: '62.01Z',
      });

      const creeUnCompteAvec = async (siretToken: string | null, siretFormulaire: string) => {
        adaptateurRechercheEntreprise.rechercheOrganisation = async (siret) =>
          siret === SIRET_SIEGE_ETRANGER ? undefined : organisationTrouvee(siret);

        await request(serveur)
          .post('/api/utilisateurs')
          .send({ ...donneesUtilisateur, siretEntite: siretFormulaire, token: tokenAvecSiret(siretToken) });

        return entrepotUtilisateur.parEmailHache('jeanne.dupont@user.com-hache');
      };

      it("utilise le SIRET du formulaire s'il a le même SIREN que celui du token", async () => {
        const jeanne = await creeUnCompteAvec(SIRET_SIEGE_ETRANGER, SIRET_ETABLISSEMENT_FRANCAIS);

        expect(jeanne?.siretEntite).toBe(SIRET_ETABLISSEMENT_FRANCAIS);
      });

      it("n'utilise pas le SIRET du formulaire s'il appartient à une autre entité", async () => {
        const jeanne = await creeUnCompteAvec(SIRET_SIEGE_ETRANGER, SIRET_AUTRE_ENTITE);

        expect(jeanne?.siretEntite).toBe(SIRET_SIEGE_ETRANGER);
      });

      it("utilise le SIRET du formulaire quand le token n'a pas de SIRET", async () => {
        const jeanne = await creeUnCompteAvec(null, SIRET_AUTRE_ENTITE);

        expect(jeanne?.siretEntite).toBe(SIRET_AUTRE_ENTITE);
      });

      it('garde le SIRET du token quand il est exploitable, même si le formulaire en fournit un autre', async () => {
        const jeanne = await creeUnCompteAvec(SIRET_ETABLISSEMENT_FRANCAIS, SIRET_AUTRE_ENTITE);

        expect(jeanne?.siretEntite).toBe(SIRET_ETABLISSEMENT_FRANCAIS);
      });
    });

    it('publie un événement de création de compte', async () => {
      await request(serveur).post('/api/utilisateurs').send(donneesUtilisateur);

      busEvenements.aRecuUnEvenement(CompteCree);
      const evenement = busEvenements.recupereEvenement(CompteCree);
      expect(evenement!.email).toBe('jeanne.dupont@user.com');
      expect(evenement!.prenom).toBe('Jeanne');
      expect(evenement!.nom).toBe('Dupont');
      expect(evenement!.infoLettre).toBe(true);
      expect(evenement!.pixelDeSuiviAccepté).toBe(true);
      expect(evenement!.telephone).toBe('0123456789');
      expect(evenement!.suivi).toBeUndefined();
    });

    it('publie un événement de création de compte avec une campagne', async () => {
      await request(serveur).post('/api/utilisateurs').query({ campagne: 'aout_2026' }).send(donneesUtilisateur);

      busEvenements.aRecuUnEvenement(CompteCree);
      const evenement = busEvenements.recupereEvenement(CompteCree);

      expect(evenement!.suivi?.campagne).toBe('aout_2026');
    });

    it('publie un événement de création de compte avec le parcours complet en destination', async () => {
      await request(serveur)
        .post('/api/utilisateurs')
        .query({ redirectUrl: 'http://mondomaine/parcours-complet' })
        .send(donneesUtilisateur);

      const evenement = busEvenements.recupereEvenement(CompteCree);

      expect(evenement!.suivi?.parcoursDestination).toBe('complet');
    });

    it('publie un événement de création de compte avec le parcours basique en destination', async () => {
      await request(serveur)
        .post('/api/utilisateurs')
        .query({ redirectUrl: 'http://mondomaine/modules/1' })
        .send(donneesUtilisateur);

      const evenement = busEvenements.recupereEvenement(CompteCree);

      expect(evenement!.suivi?.parcoursDestination).toBe('allégé');
    });

    it('publie un événement de création de compte avec la source', async () => {
      await request(serveur)
        .post('/api/utilisateurs')
        .query({ pageSource: '/parcours-securisation-hero' })
        .send(donneesUtilisateur);

      const evenement = busEvenements.recupereEvenement(CompteCree);

      expect(evenement!.suivi?.source).toBe('/parcours-securisation-hero');
    });

    describe('concernant la validation des données', () => {
      it('valide le téléphone', async () => {
        const reponse = await request(serveur)
          .post('/api/utilisateurs')
          .send({
            ...donneesUtilisateur,
            telephone: 'ABCD',
          });
        expect(reponse.status).toBe(HttpStatusCode.BadRequest);
        expect(reponse.body.fieldErrors.telephone[0]).toBe('Le téléphone est invalide');
      });

      it('valide les domaines de spécialité', async () => {
        const reponse = await request(serveur)
          .post('/api/utilisateurs')
          .send({
            ...donneesUtilisateur,
            domainesSpecialite: [],
          });
        expect(reponse.status).toBe(HttpStatusCode.BadRequest);
        expect(reponse.body.fieldErrors.domainesSpecialite[0]).toBe('Les domaines de spécialité sont invalides');
      });

      it('valide le siret', async () => {
        const reponse = await request(serveur)
          .post('/api/utilisateurs')
          .send({
            ...donneesUtilisateur,
            siretEntite: 'unMauvaisSiret',
          });
        expect(reponse.status).toBe(HttpStatusCode.BadRequest);
        expect(reponse.body.fieldErrors.siretEntite[0]).toBe('Le siret est invalide');
      });

      it("valide l'acceptation des CGU", async () => {
        const reponse = await request(serveur)
          .post('/api/utilisateurs')
          .send({
            ...donneesUtilisateur,
            cguAcceptees: 12,
          });
        expect(reponse.status).toBe(HttpStatusCode.BadRequest);
        expect(reponse.body.fieldErrors.cguAcceptees[0]).toBe("L'acceptation des CGU est invalide");
      });

      it("valide l'acceptation de l'infolettre", async () => {
        const reponse = await request(serveur)
          .post('/api/utilisateurs')
          .send({
            ...donneesUtilisateur,
            infolettreAcceptee: 12,
          });
        expect(reponse.status).toBe(HttpStatusCode.BadRequest);
        expect(reponse.body.fieldErrors.infolettreAcceptee[0]).toBe("L'acceptation de l'infolettre est invalide");
      });

      describe('valide le token', () => {
        it("lorsqu'il est vide", async () => {
          const reponse = await request(serveur)
            .post('/api/utilisateurs')
            .send({
              ...donneesUtilisateur,
              token: '',
            });
          expect(reponse.status).toBe(HttpStatusCode.BadRequest);
          expect(reponse.body.fieldErrors.token[0]).toBe('Le token est invalide');
        });

        it("lorsqu'il est mal signé", async () => {
          adaptateurJWT.decode = () => {
            throw new JsonWebTokenError('Le token est invalide');
          };
          const reponse = await request(serveur)
            .post('/api/utilisateurs')
            .send({
              ...donneesUtilisateur,
              token: 'azertyui',
            });
          expect(reponse.status).toBe(HttpStatusCode.BadRequest);
          expect(reponse.body.erreur).toBe('Le token est invalide');
        });
      });
    });
  });
});
