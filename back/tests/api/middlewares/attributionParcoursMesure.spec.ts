import { Request, Response } from 'express';
import { beforeEach, describe, expect, it } from 'vitest';

import { Parcours } from '@metier/parcours.js';
import { fabriqueAttributionParcours } from '@api/middlewares/attributionParcours.js';
import { fabriqueAttributionParcoursMesure } from '@api/middlewares/attributionParcoursMesure.js';

import { fabriqueBusPourLesTests, MockBusEvenement } from '../../bus/busPourLesTests.js';
import { EntrepotMesureMemoire } from '../../persistance/entrepotMesureMemoire.js';
import { EntrepôtModuleMémoire } from '../../persistance/entrepôtModuleMémoire.js';
import { EntrepotUtilisateurMemoire } from '../../persistance/entrepotUtilisateurMemoire.js';
import { fauxRapporteur } from '../fauxObjets.js';
import { ConstructeurDeMesure } from '../mesures/constructeurDeMesure.js';
import { ConstructeurDeModule } from '../mesures/constructeurDeModule.js';
import { ConstructeurDUtilisateur } from '../mesures/constructeurDUtilisateur.js';
import { fabriqueModuleCyberdépart, mesureAuthentA2Etapes } from '../objetsPretsALEmploi.js';

describe("Le middleware d'attribution de parcours par mesure", () => {
  let entrepotMesure: EntrepotMesureMemoire;
  let entrepôtModule: EntrepôtModuleMémoire;
  let busEvenements: MockBusEvenement;
  let entrepotUtilisateur: EntrepotUtilisateurMemoire;

  beforeEach(() => {
    entrepotMesure = new EntrepotMesureMemoire();
    entrepôtModule = new EntrepôtModuleMémoire();
    entrepotUtilisateur = new EntrepotUtilisateurMemoire();
    busEvenements = fabriqueBusPourLesTests(fauxRapporteur);
  });
  it("n'attribut pas de parcours si l'id de mesure est invalide", async () => {
    let attributionParcoursAppellé = false;
    const attributionParcours = () => async () => {
      attributionParcoursAppellé = true;
    };

    const attributionParcoursMesure = fabriqueAttributionParcoursMesure({
      entrepotMesure,
      entrepôtModule,
      attributionParcours,
    });

    const requête = {
      params: {
        id: 'fauxId',
      },
    } as Partial<Request>;
    await attributionParcoursMesure(requête as Request, {} as Response, () => {});

    expect(attributionParcoursAppellé).toBe(false);
  });

  it('attribut le parcours allégé si la mesure est dans le module Cyberdépart', async () => {
    let attributionParcoursAppellé = '';
    const attributionParcours = (parcours: Parcours) => async () => {
      attributionParcoursAppellé = parcours;
    };
    const moduleCyberdépart = fabriqueModuleCyberdépart();
    const mesure = mesureAuthentA2Etapes();
    moduleCyberdépart.mesures = [mesure];
    await entrepotMesure.ajoute(mesure);
    await entrepôtModule.ajoute(moduleCyberdépart);
    const attributionParcoursMesure = fabriqueAttributionParcoursMesure({
      entrepotMesure,
      entrepôtModule,
      attributionParcours,
    });

    const requête = {
      params: {
        id: mesure.id,
      },
    } as Partial<Request>;
    await attributionParcoursMesure(requête as Request, {} as Response, () => {});

    expect(attributionParcoursAppellé).toBe('allégé');
  });

  it("attribut le parcours complet si la mesure n'est pas dans le module Cyberdépart", async () => {
    let attributionParcoursAppellé = '';
    const attributionParcours = (parcours: Parcours) => async () => {
      attributionParcoursAppellé = parcours;
    };
    const module = new ConstructeurDeModule().avecLId(4).construis();
    const mesure = mesureAuthentA2Etapes();
    module.mesures = [mesure];
    await entrepotMesure.ajoute(mesure);
    await entrepôtModule.ajoute(module);
    const attributionParcoursMesure = fabriqueAttributionParcoursMesure({
      entrepotMesure,
      entrepôtModule,
      attributionParcours,
    });

    const requête = {
      params: {
        id: mesure.id,
      },
    } as Partial<Request>;
    await attributionParcoursMesure(requête as Request, {} as Response, () => {});

    expect(attributionParcoursAppellé).toBe('complet');
  });

  it('attribut le parcours complet si le parcours cible est indiqué', async () => {
    const utilisateur = new ConstructeurDUtilisateur().avecLEmail('chuck@yopmail.com').construis();
    await entrepotUtilisateur.ajoute(utilisateur);
    const attributionParcours = fabriqueAttributionParcours({ entrepotUtilisateur, busEvenements });
    const module = new ConstructeurDeModule().avecLId(0).construis();
    const mesure = new ConstructeurDeMesure().avecLId('AUTH.5').construis();
    module.mesures = [mesure];
    await entrepotMesure.ajoute(mesure);
    await entrepôtModule.ajoute(module);
    const attributionParcoursMesure = fabriqueAttributionParcoursMesure({
      entrepotMesure,
      entrepôtModule,
      attributionParcours,
    });

    const requête = {
      originalUrl: '/',
      params: {
        id: mesure.id,
      },
      query: {
        parcoursCible: 'complet',
      },
      utilisateur,
    } as Partial<Request>;
    await attributionParcoursMesure(requête as Request, {} as Response, () => {});

    const utilisateurMitÀJour = await entrepotUtilisateur.parEmailHache(utilisateur.emailHache());

    expect(utilisateurMitÀJour?.parcoursActuel()).toBe('complet');
  });
});
