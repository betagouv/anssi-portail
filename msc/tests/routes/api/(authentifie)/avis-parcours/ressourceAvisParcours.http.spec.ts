import type { Server } from 'node:http';
import { creeServeur } from '@api/msc/index.js';
import { MockBusEvenement } from '#tests/support/bus/busPourLesTests';
import { utilisateurDeTest } from '#tests/support/constructeurs/constructeurDUtilisateur';
import { encodeSession } from '#tests/support/cookie';
import { configurationDeTestDuServeur, fausseMessagerieInstantanee, fauxRapporteur } from '#tests/support/fauxObjets';
import { EntrepotUtilisateurMemoire } from '#tests/support/persistance/entrepotUtilisateurMemoire';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

import { AvisParcours } from '@metier/avisParcours.js';
import { MessagerieInstantanee } from '@metier/messagerieInstantanee.js';
import { AvisParcoursDonné } from '@bus/evenements/avisParcoursDonne.js';

describe('La ressource avis parcours', () => {
  let serveur: Server;
  const requête = () => request.agent(serveur).set('Host', 'msc.test').set('Origin', 'http://msc.test');
  let messagerieInstantanee: MessagerieInstantanee;
  let busEvenements: MockBusEvenement;
  let entrepotUtilisateur: EntrepotUtilisateurMemoire;

  const avisParcoursValide = {
    typeDeRetour: 'spontané',
    niveauDUtilité: 2,
    recommandationAutreOrganisation: 'oui',
    commentaireAmélioration: 'Super',
    souhaiteÊtreRecontacté: true,
  };
  beforeEach(() => {
    entrepotUtilisateur = new EntrepotUtilisateurMemoire();
    messagerieInstantanee = {
      ...fausseMessagerieInstantanee,
    };
    busEvenements = new MockBusEvenement(fauxRapporteur);
    serveur = creeServeur({
      ...configurationDeTestDuServeur,
      busEvenements,
      messagerieInstantanee,
      entrepotUtilisateur,
    });
  });

  describe('sur demande POST', () => {
    const cookie = encodeSession({ email: 'jeanne.dupont@mail.com', token: 'valide' });
    it("retourne une erreur 401 si l'utilisateur n'est pas connecté", async () => {
      const réponse = await requête().post('/api/avis-parcours').send({
        typeDeRetour: 'spontané',
        niveauDUtilité: 1,
      });

      expect(réponse.status).toBe(HttpStatusCode.Unauthorized);
    });

    describe('retourne une erreur 400', () => {
      const avisValide = {
        typeDeRetour: 'spontané',
        niveauDUtilité: 3,
        recommandationAutreOrganisation: 'oui',
        commentaireAmélioration: 'Bonjour !',
        souhaiteÊtreRecontacté: true,
      };

      const posteUnAvisParcours = (corps: object | string) =>
        requête().post('/api/avis-parcours').set('Cookie', cookie).send(corps);

      const sansChamp = (champ: keyof typeof avisValide) => {
        const { [champ]: _, ...reste } = avisValide;
        return reste;
      };

      it.each([
        ['typeDeRetour', 'absent'],
        ['niveauDUtilité', 'absent'],
        ['recommandationAutreOrganisation', 'absente'],
        ['commentaireAmélioration', 'absent'],
        ['souhaiteÊtreRecontacté', 'absent'],
      ] as [keyof typeof avisValide, string][])('si le champ %s est %s', async (champ) => {
        const réponse = await posteUnAvisParcours(sansChamp(champ));

        expect(réponse.status).toBe(HttpStatusCode.BadRequest);
      });

      it.each([0, 6, 2.5, '3', null])("si le niveau d'utilité est invalide (%s)", async (niveauDUtilité) => {
        const réponse = await posteUnAvisParcours({ ...avisValide, niveauDUtilité });

        expect(réponse.status).toBe(HttpStatusCode.BadRequest);
      });

      it.each(['toujours', '', 'OUI', true, null])(
        'si la recommandation à une autre organisation est invalide (%s)',
        async (recommandationAutreOrganisation) => {
          const réponse = await posteUnAvisParcours({ ...avisValide, recommandationAutreOrganisation });

          expect(réponse.status).toBe(HttpStatusCode.BadRequest);
        }
      );

      it.each([
        ['vide', ''],
        ['trop long', 'a'.repeat(8 * 1024 + 1)],
        ['pas une chaîne', 42],
      ])('si le commentaire d’amélioration est %s', async (_, commentaireAmélioration) => {
        const réponse = await posteUnAvisParcours({ ...avisValide, commentaireAmélioration });

        expect(réponse.status).toBe(HttpStatusCode.BadRequest);
      });

      it.each(['oui', 'true', 1, null])(
        'si le souhait d’être recontacté n’est pas un booléen (%s)',
        async (souhaiteÊtreRecontacté) => {
          const réponse = await posteUnAvisParcours({ ...avisValide, souhaiteÊtreRecontacté });

          expect(réponse.status).toBe(HttpStatusCode.BadRequest);
        }
      );

      it('si le corps contient un champ inconnu', async () => {
        const réponse = await posteUnAvisParcours({ ...avisValide, champInconnu: 'valeur' });

        expect(réponse.status).toBe(HttpStatusCode.BadRequest);
      });

      it('si le corps est vide', async () => {
        const réponse = await posteUnAvisParcours({});

        expect(réponse.status).toBe(HttpStatusCode.BadRequest);
      });
    });

    it.each([
      ['mi-parcours', undefined, HttpStatusCode.Created],
      ['mi-parcours', 'oui', HttpStatusCode.BadRequest],
      ['spontané', undefined, HttpStatusCode.BadRequest],
      ['parcours terminé', undefined, HttpStatusCode.BadRequest],
      ['parcours terminé', 'oui', HttpStatusCode.Created],
      ['inconnu', 'oui', HttpStatusCode.BadRequest],
    ])('valide le statut %s avec recommandation %s', async (typeDeRetour, recommandation, statut) => {
      const utilisateur = utilisateurDeTest().avecLEmail('intermediaire@yopmail.com').construis();
      await utilisateur.rejoinsParcours('allégé', busEvenements, 'visite-page-mesure');
      await entrepotUtilisateur.ajoute(utilisateur);
      const { recommandationAutreOrganisation: _, ...avis } = avisParcoursValide;
      const réponse = await requête()
        .post('/api/avis-parcours')
        .set('Cookie', encodeSession({ email: utilisateur.email, token: 'valide' }))
        .send({
          ...avis,
          typeDeRetour,
          ...(recommandation ? { recommandationAutreOrganisation: recommandation } : {}),
        });
      expect(réponse.statusCode).toBe(statut);
      if (statut === HttpStatusCode.Created)
        expect(busEvenements.recupereEvenement(AvisParcoursDonné)?.typeDeRetour).toBe(typeDeRetour);
    });

    it("retourne une erreur 500 si l'utilisateur n'a pas de parcours", async () => {
      const utilisateurSansParcours = utilisateurDeTest().avecLEmail('test@yopmail.com').construis();
      const cookie = encodeSession({ email: utilisateurSansParcours.email, token: 'valide' });
      const réponse = await requête().post('/api/avis-parcours').set('Cookie', cookie).send(avisParcoursValide);

      expect(réponse.statusCode).toEqual(HttpStatusCode.InternalServerError);
    });

    it('envoie les données à la messagerie instantannée', async () => {
      const utilisateurAvecParcours = utilisateurDeTest().avecLEmail('utilisateurParcours@yopmail.com').construis();
      await entrepotUtilisateur.ajoute(utilisateurAvecParcours);
      await utilisateurAvecParcours.rejoinsParcours('complet', busEvenements, 'visite-page-mesure');
      const cookie = encodeSession({ email: utilisateurAvecParcours.email, token: 'valide' });

      let avisParcoursEnvoyé: AvisParcours | undefined;
      messagerieInstantanee.notifieUnAvisParcours = async (avisParcours: AvisParcours) => {
        avisParcoursEnvoyé = avisParcours;
      };

      await requête().post('/api/avis-parcours').set('Cookie', cookie).send(avisParcoursValide);

      expect(avisParcoursEnvoyé).toEqual({
        typeDeRetour: 'spontané',
        niveauDUtilité: 2,
        recommandationAutreOrganisation: 'oui',
        commentaireAmélioration: 'Super',
        souhaiteÊtreRecontacté: true,
        parcours: 'complet',
        emailDeContact: 'utilisateurParcours@yopmail.com',
        pageSource: undefined,
      });
    });

    it('publie un évènement sur le bus', async () => {
      const utilisateurAvecParcours = utilisateurDeTest().avecLEmail('utilisateurParcours2@yopmail.com').construis();
      await utilisateurAvecParcours.rejoinsParcours('complet', busEvenements, 'visite-page-mesure');
      await entrepotUtilisateur.ajoute(utilisateurAvecParcours);
      const cookie = encodeSession({ email: utilisateurAvecParcours.email, token: 'valide' });

      const réponse = await requête().post('/api/avis-parcours').set('Cookie', cookie).send(avisParcoursValide);

      expect(réponse.statusCode).toBe(HttpStatusCode.Created);
      const evenement = busEvenements.recupereEvenement(AvisParcoursDonné);

      expect(evenement).toEqual({
        typeDeRetour: 'spontané',
        niveauDUtilité: 2,
        recommandationAutreOrganisation: 'oui',
        commentaireAmélioration: 'Super',
        souhaiteÊtreRecontacté: true,
        parcours: 'complet',
        emailDeContact: 'utilisateurParcours2@yopmail.com',
        pageSource: undefined,
      });
    });

    it('envoie la page source à la messagerie instantanée', async () => {
      const utilisateurAvecParcours = utilisateurDeTest().avecLEmail('utilisateurParcours@yopmail.com').construis();
      await entrepotUtilisateur.ajoute(utilisateurAvecParcours);
      await utilisateurAvecParcours.rejoinsParcours('complet', busEvenements, 'visite-page-mesure');
      const cookieAvecParcours = encodeSession({ email: utilisateurAvecParcours.email, token: 'valide' });
      let avisParcoursEnvoyé: AvisParcours | undefined;
      messagerieInstantanee.notifieUnAvisParcours = async (avisParcours: AvisParcours) => {
        avisParcoursEnvoyé = avisParcours;
      };

      await requête()
        .post('/api/avis-parcours?pageSource=/mesures/CRISE.8')
        .set('Cookie', cookieAvecParcours)
        .send(avisParcoursValide);

      expect(avisParcoursEnvoyé!.pageSource).toBe('/mesures/CRISE.8');
    });
  });
});
