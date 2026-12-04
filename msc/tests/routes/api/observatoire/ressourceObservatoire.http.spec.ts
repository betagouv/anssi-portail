import type { Server } from 'node:http';
import { creeServeur } from '@api/msc/index.js';
import { configurationDeTestDuServeur } from '#tests/support/fauxObjets';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

import { ServiceObservatoire } from '@metier/serviceObservatoire.js';
import { AdaptateurObservatoireMACMemoire } from '@infra/observatoireDesDonnees/adaptateurObservatoireMACMemoire.js';
import { AdaptateurObservatoireMenaceCyber } from '@infra/observatoireDesDonnees/adaptateurObservatoireMenaceCyberMemoire.js';
import { AdaptateurObservatoireMSCMemoire } from '@infra/observatoireDesDonnees/adaptateurObservatoireMSCMemoire.js';

describe('La ressource Observatoire', () => {
  describe('sur demande GET', () => {
    let serveur: Server;
    let serviceObservatoire: ServiceObservatoire;

    const serveurAvecObservatoire = (actif: boolean) =>
      creeServeur({
        ...configurationDeTestDuServeur,
        serviceObservatoire,
        adaptateurEnvironnement: {
          ...configurationDeTestDuServeur.adaptateurEnvironnement,
          fonctionnalites: {
            ...configurationDeTestDuServeur.adaptateurEnvironnement.fonctionnalites,
            observatoire: () => actif,
          },
        },
      });

    beforeEach(() => {
      serviceObservatoire = new ServiceObservatoire({
        adaptateurObservatoireMSS: {
          totalServices: async () => 3,
          cumulMensuelServices: async () => [{ mois: '2026-01', cumul: 3 }],
          mesuresFaitesParMois: async () => [{ mois: '2026-01', total: 42 }],
          servicesParNiveauSecurite: async () => [{ niveauSecurite: 'Modérés', total: 3 }],
          cumulMensuelHomologations: async () => [{ mois: '2026-01', cumul: 1 }],
          dateDerniereExecution: async () => new Date('2026-02-01T08:00:00.000Z'),
        },
        adaptateurObservatoireMSC: new AdaptateurObservatoireMSCMemoire(),
        adaptateurObservatoireMAC: new AdaptateurObservatoireMACMemoire(),
        adaptateurObservatoireMenaceCyber: new AdaptateurObservatoireMenaceCyber(),
      });
      serveur = serveurAvecObservatoire(true);
    });

    it('renvoie les données du service', async () => {
      const reponse = await request(serveur).get('/api/observatoire');

      expect(reponse.status).toBe(HttpStatusCode.Ok);
      expect(Object.keys(reponse.body.projets)).toEqual(['services', 'mesuresFaites', 'homologations']);
      expect(Object.keys(reponse.body.organisations)).toEqual([
        'testsMaturite',
        'testsSensibilisation',
        'demarchesInitiees',
        'diagnosticsCyberdepart',
        'cyberdepartsValides',
        'completions',
      ]);
      expect(Object.keys(reponse.body.menaceCyber)).toEqual([
        'evenementsSecurite',
        'incidents',
        'rançongiciels',
        'fraudesVirement',
        'cyberharcèlements',
        'volsDonnées',
      ]);
    });

    describe('concernant les filtres des données des organisations', () => {
      const donneesOrganisationsAvec = async (query: string) => {
        const donneesOrganisations = vi.spyOn(serviceObservatoire, 'donneesOrganisations');
        const reponse = await request(serveur).get(`/api/observatoire${query}`);
        return { reponse, donneesOrganisations };
      };

      it("n'applique aucun filtre en l'absence de query string", async () => {
        const { reponse, donneesOrganisations } = await donneesOrganisationsAvec('');

        expect(reponse.status).toBe(HttpStatusCode.Ok);
        expect(donneesOrganisations).toHaveBeenCalledWith({});
      });

      it('transmet les filtres de la query string au service', async () => {
        const { reponse, donneesOrganisations } = await donneesOrganisationsAvec(
          '?region=FR-IDF&departement=75&secteurActivite=C&typesOrganisation=TPE,collectivite'
        );

        expect(reponse.status).toBe(HttpStatusCode.Ok);
        expect(donneesOrganisations).toHaveBeenCalledWith({
          region: 'FR-IDF',
          departement: '75',
          secteurActivite: 'C',
          typesOrganisation: ['TPE', 'collectivite'],
        });
      });

      it.each([
        ['une région inconnue', '?region=FR-XXX'],
        ['un département inconnu', '?departement=999'],
        ["un secteur d'activité inconnu", '?secteurActivite=ZZ'],
        ["un type d'organisation inconnu", '?typesOrganisation=TPE,multinationale'],
        ['un filtre inconnu', '?ville=Paris'],
        ['un filtre répété', '?region=FR-IDF&region=FR-BRE'],
      ])('répond 400 pour %s', async (_, query) => {
        const { reponse, donneesOrganisations } = await donneesOrganisationsAvec(query);

        expect(reponse.status).toBe(HttpStatusCode.BadRequest);
        expect(donneesOrganisations).not.toHaveBeenCalled();
      });
    });

    it('répond 404 lorsque la fonctionnalité est désactivée', async () => {
      const reponse = await request(serveurAvecObservatoire(false)).get('/api/observatoire');

      expect(reponse.status).toBe(HttpStatusCode.NotFound);
    });
  });
});
