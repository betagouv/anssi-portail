import type { Server } from 'node:http';
import { fabriquePublieMesureConsultée } from '#server/application/navigation/publieMesureConsultee';
import { fabriqueBusPourLesTests, MockBusEvenement } from '#tests/support/bus/busPourLesTests';
import { ConstructeurDeModule } from '#tests/support/constructeurs/constructeurDeModule';
import { encodeSession } from '#tests/support/cookie';
import {
  configurationDeTestDuServeur,
  fauxGestionnaireRequêtesComplémentaires,
  fauxRapporteur,
} from '#tests/support/fauxObjets';
import { hectorDurant, jeanneDupont } from '#tests/support/objetsPretsALEmploi';
import { EntrepotFavoriMemoire } from '#tests/support/persistance/entrepotFavoriMemoire';
import { EntrepôtModuleMémoire } from '#tests/support/persistance/entrepotModuleMemoire';
import { EntrepotUtilisateurMemoire } from '#tests/support/persistance/entrepotUtilisateurMemoire';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

import { Parcours } from '@metier/parcours.js';
import { MesureConsultee } from '@bus/evenements/mesureConsultee.js';
import { creeServeur } from '@http/serveur.js';

describe('Les pages connectées MSC', () => {
  let serveur: Server;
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

    it('rend les cartes de favoris propres à chaque session', async () => {
      const entrepotFavori = new EntrepotFavoriMemoire();
      await entrepotUtilisateur.ajoute(jeanneDupont);
      await entrepotUtilisateur.ajoute(hectorDurant);
      await entrepotFavori.ajoute({ utilisateur: jeanneDupont, idItemCyber: '/ressources/reflexes-cyber' });
      const serveur = creeServeur({ ...configurationDeTestDuServeur, entrepotUtilisateur, entrepotFavori });

      const [jeanne, hector] = await Promise.all(
        [jeanneDupont, hectorDurant].map((utilisateur) =>
          request(serveur)
            .get('/favoris')
            .set('Cookie', encodeSession({ email: utilisateur.email, token: 'valide' }))
            .expect(200)
        )
      );

      expect(jeanne.text).toContain('href="/ressources/reflexes-cyber"');
      expect(jeanne.text).toContain('Retirer le favori');
      expect(hector.text).not.toContain('href="/ressources/reflexes-cyber"');
      expect(hector.text).toContain('Explorer le catalogue');
    });

    it('rend les modules du parcours et leurs liens dans le HTML', async () => {
      const entrepôtModule = new EntrepôtModuleMémoire();
      await entrepôtModule.ajoute(new ConstructeurDeModule().avecLId(2).avecLeNom('Module témoin').construis());
      await entrepotUtilisateur.ajoute(jeanneDupont);
      const serveur = creeServeur({ ...configurationDeTestDuServeur, entrepotUtilisateur, entrepôtModule });

      const réponse = await request(serveur)
        .get('/parcours-complet')
        .set('Cookie', encodeSession({ email: jeanneDupont.email, token: 'valide' }))
        .expect(200);

      const données = await request(serveur)
        .get('/parcours-complet/__data.json')
        .set('Cookie', encodeSession({ email: jeanneDupont.email, token: 'valide' }))
        .expect(200);
      expect(données.text).toContain('Module témoin');
      expect(réponse.text.replaceAll(/<!--.*?-->/gsu, '')).toMatch(/<h2[^>]*>\s*Module témoin\s*<\/h2>/u);
      expect(réponse.text).toContain('href="/modules/2"');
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
          attributionParcours: (parcours: Parcours) => async () => {
            parcoursAppellé = parcours;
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
