import { beforeEach, describe, expect, it } from 'vitest';

import { Parcours } from '@metier/parcours.js';
import type { Utilisateur } from '@metier/utilisateur.js';
import { fabriqueAttributionParcours } from '@api/navigation/attributionParcours.js';
import { fabriqueAttributionParcoursMesure } from '@api/navigation/attributionParcoursMesure.js';

import { fabriqueBusPourLesTests, MockBusEvenement } from '../../bus/busPourLesTests.js';
import { EntrepotMesureMemoire } from '../../persistance/entrepotMesureMemoire.js';
import { EntrepôtModuleMémoire } from '../../persistance/entrepotModuleMemoire.js';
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
  let utilisateur: Utilisateur;
  let parcoursAttribué: Parcours | undefined;
  let attributionParcoursMesure: ReturnType<typeof fabriqueAttributionParcoursMesure>;

  beforeEach(() => {
    entrepotMesure = new EntrepotMesureMemoire();
    entrepôtModule = new EntrepôtModuleMémoire();
    entrepotUtilisateur = new EntrepotUtilisateurMemoire();
    busEvenements = fabriqueBusPourLesTests(fauxRapporteur);

    parcoursAttribué = undefined;
    utilisateur = new ConstructeurDUtilisateur().avecLEmail('chuck@yopmail.com').construis();
    const attributionParcours = (parcours: Parcours) => async () => {
      parcoursAttribué = parcours;
    };
    attributionParcoursMesure = fabriqueAttributionParcoursMesure({
      entrepotMesure,
      entrepôtModule,
      attributionParcours,
    });
  });

  it("n'attribut pas de parcours si l'id de mesure est invalide", async () => {
    await attributionParcoursMesure('fauxId', new URL('http://localhost/mesures/mesure'), utilisateur);

    expect(parcoursAttribué).toBeUndefined();
  });

  it('attribut le parcours allégé si la mesure est dans le module Cyberdépart', async () => {
    const moduleCyberdépart = fabriqueModuleCyberdépart();
    const mesure = mesureAuthentA2Etapes();
    moduleCyberdépart.mesures = [mesure];
    await entrepotMesure.ajoute(mesure);
    await entrepôtModule.ajoute(moduleCyberdépart);

    await attributionParcoursMesure(mesure.id, new URL('http://localhost/mesures/mesure'), utilisateur);

    expect(parcoursAttribué).toBe('allégé');
  });

  it("attribut le parcours complet si la mesure n'est pas dans le module Cyberdépart", async () => {
    const module = new ConstructeurDeModule().avecLId(4).construis();
    const mesure = mesureAuthentA2Etapes();
    module.mesures = [mesure];
    await entrepotMesure.ajoute(mesure);
    await entrepôtModule.ajoute(module);

    await attributionParcoursMesure(mesure.id, new URL('http://localhost/mesures/mesure'), utilisateur);

    expect(parcoursAttribué).toBe('complet');
  });

  it('attribut le parcours complet si le parcours cible est indiqué', async () => {
    await entrepotUtilisateur.ajoute(utilisateur);
    const attributionParcoursRéelle = fabriqueAttributionParcours({ entrepotUtilisateur, busEvenements });
    const module = new ConstructeurDeModule().avecLId(0).construis();
    const mesure = new ConstructeurDeMesure().avecLId('AUTH.5').construis();
    module.mesures = [mesure];
    await entrepotMesure.ajoute(mesure);
    await entrepôtModule.ajoute(module);
    const attributionParcoursMesureRéelle = fabriqueAttributionParcoursMesure({
      entrepotMesure,
      entrepôtModule,
      attributionParcours: attributionParcoursRéelle,
    });

    await attributionParcoursMesureRéelle(
      mesure.id,
      new URL('http://localhost/mesures/mesure?parcoursCible=complet'),
      utilisateur
    );

    const utilisateurMitÀJour = await entrepotUtilisateur.parEmailHache(utilisateur.emailHache());

    expect(utilisateurMitÀJour?.parcoursActuel()).toBe('complet');
  });
});
