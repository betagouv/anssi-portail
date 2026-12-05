import { fabriqueAttributionParcours } from '#server/application/navigation/attributionParcours';
import { fabriqueAttributionParcoursMesure } from '#server/application/navigation/attributionParcoursMesure';
import { fabriqueBusPourLesTests, MockBusEvenement } from '#tests/support/bus/busPourLesTests';
import { ConstructeurDeMesure } from '#tests/support/constructeurs/constructeurDeMesure';
import { ConstructeurDeModule } from '#tests/support/constructeurs/constructeurDeModule';
import { ConstructeurDUtilisateur } from '#tests/support/constructeurs/constructeurDUtilisateur';
import { fauxRapporteur } from '#tests/support/fauxObjets';
import { fabriqueModuleCyberdépart, mesureAuthentA2Etapes } from '#tests/support/objetsPretsALEmploi';
import { EntrepotMesureMemoire } from '#tests/support/persistance/entrepotMesureMemoire';
import { EntrepôtModuleMémoire } from '#tests/support/persistance/entrepotModuleMemoire';
import { EntrepotUtilisateurMemoire } from '#tests/support/persistance/entrepotUtilisateurMemoire';
import { beforeEach, describe, expect, it } from 'vitest';

import { Parcours } from '@metier/parcours.js';
import type { Utilisateur } from '@metier/utilisateur.js';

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
