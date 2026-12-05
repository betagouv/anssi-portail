import { chargeMesure } from '#server/application/parcours/chargeParcours';
import { utilisateurDeTest } from '#tests/support/constructeurs/constructeurDUtilisateur';
import { jeanneDupont, mesureAuthentA2Etapes } from '#tests/support/objetsPretsALEmploi';
import { EntrepotMesureMemoire } from '#tests/support/persistance/entrepotMesureMemoire';
import { beforeEach, describe, expect, it } from 'vitest';

import { Mesure } from '@metier/mesure.js';
import { ExigenceNIS2 } from '@metier/nis2/exigence.js';

describe('La lecture d’une mesure', () => {
  let entrepotMesure: EntrepotMesureMemoire;
  let authentA2Etapes: Mesure;

  beforeEach(async () => {
    entrepotMesure = new EntrepotMesureMemoire();
    authentA2Etapes = mesureAuthentA2Etapes();
    await entrepotMesure.ajoute(authentA2Etapes);
  });

  it('renvoie les détails de la mesure', async () => {
    const mesure = await chargeMesure(entrepotMesure, 'AUTH.5', jeanneDupont);

    expect(mesure?.id).toBe('AUTH.5');
    expect(mesure?.titre).toBe(
      'Activer la vérification en deux étapes ou un autre moyen de renforcement de la sécurité de l’accès aux comptes'
    );
    expect(mesure?.phraseAccroche).toBe('Empêchez qu’un compte soit utilisé, même si le mot de passe a fuité 💨');
    expect(mesure?.explications)
      .toBe(`Un mot de passe seul ne suffit pas toujours à protéger un compte. En activant une deuxième vérification, vous ajoutez une sécurité supplémentaire au moment de la connexion : un code reçu sur une application, une clé physique, une empreinte digitale ou, à défaut, un code par SMS.

Ainsi, même si un mot de passe est volé ou deviné, l’accès au compte reste beaucoup plus difficile pour une personne malveillante.`);
    expect(mesure?.actionPrioritaire)
      .toBe(`Mettre en oeuvre la vérification en deux étapes sur les services importants, a minima :
* l’accès aux mails,
* les services en ligne,
* tous les accès distants (ex. télétravail),
* les comptes d’administration.`);
    expect(mesure?.actionFacileAFaire).toBe(
      `Dans les principales suites collaboratives (La Suite Numérique, Microsoft 365, Google Workspace, etc.), la vérification en deux étapes est incluse — il suffit de l’activer dans les paramètres de sécurité, sans surcoût ni outil supplémentaire.`
    );
    expect(mesure?.ordre).toBe(10);
    expect(mesure?.risques).toHaveLength(3);
    expect(mesure?.risques[0].libelle).toBe('Un compte utilise a votre place');
    expect(mesure?.risques[1].libelle).toBe('Un acces non autorise a un outil en ligne');
    expect(mesure?.risques[2].libelle).toBe('Connexion frauduleuse sans alerte');
    expect(mesure?.liens).toHaveLength(1);
    expect(mesure?.liens[0].libelle).toBe(
      'Guide ANSSI — Recommandations relatives à l’authentification multifacteur et aux mots de passe'
    );
  });

  it('renvoie les informations ReCyF de la mesure', async () => {
    const mesure = await chargeMesure(entrepotMesure, 'AUTH.5', jeanneDupont);

    expect(mesure?.exigences).toHaveLength(1);
    const exigence = mesure?.exigences[0] as ExigenceNIS2;
    expect(exigence.reference).toBe('10.B.5-EI/EE');
    expect(exigence.entitesCible).toEqual(['EntiteEssentielle', 'EntiteImportante']);
    expect(exigence.objectifSecurite).toBe(
      'Objectif de sécurité 10: Gestion des identités et des accès des utilisateurs aux systèmes d’information'
    );
    expect(exigence.thematique).toBe('Authentification');
    expect(exigence.contenu).toBe('Les facteurs d’authentification...');
    expect(exigence.contenuEnAnglais).toBe('The authentication factors...');
  });

  it('ignore une mesure inconnue', async () => {
    const mesure = await chargeMesure(entrepotMesure, 'INCONNU.0', jeanneDupont);

    expect(mesure).toBeUndefined();
  });

  it('indique que la mesure a été prise en compte', async () => {
    const unUtilisateurAvecUnePriseEnCompte = utilisateurDeTest()
      .avecUneMesurePriseEnCompte(authentA2Etapes)
      .construis();

    const mesure = await chargeMesure(entrepotMesure, 'AUTH.5', unUtilisateurAvecUnePriseEnCompte);

    expect(mesure?.estPriseEnCompte).toBe(true);
  });

  it('indique qu’une mesure n’a pas été prise en compte', async () => {
    const mesure = await chargeMesure(entrepotMesure, 'AUTH.5', jeanneDupont);

    expect(mesure?.estPriseEnCompte).toBe(false);
  });

  it("renvoie l'id du module d'une mesure", async () => {
    const mesure = await chargeMesure(entrepotMesure, 'AUTH.5', jeanneDupont);

    expect(mesure?.idModule).toBe(3);
  });

  it("renvoie le nom du module d'une mesure", async () => {
    const mesure = await chargeMesure(entrepotMesure, 'AUTH.5', jeanneDupont);

    expect(mesure?.nomModule).toBe('Module 3');
  });
});
