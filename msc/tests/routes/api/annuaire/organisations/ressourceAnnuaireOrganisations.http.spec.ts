import type { Server } from 'node:http';
import { creeServeur } from '@api/msc/index.js';
import { configurationDeTestDuServeur, fauxAdaptateurRechercheEntreprise } from '#tests/support/fauxObjets';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

import { AdaptateurRechercheEntreprise, ResultatRechercheEntreprise } from '@infra/adaptateurRechercheEntreprise.js';

describe('quand requête GET sur `/api/annuaire/organisations`', () => {
  let serveur: Server;

  beforeEach(() => {
    serveur = creeServeur(configurationDeTestDuServeur);
  });

  it('retourne une erreur HTTP 400 si le terme de recherche est vide', async () => {
    const reponse = await request(serveur).get('/api/annuaire/organisations?recherche=&departement=mon>departement');
    expect(reponse.status).toBe(HttpStatusCode.BadRequest);
  });

  it("retourne une erreur HTTP 400 si le département n'existe pas", async () => {
    const reponse = await request(serveur).get('/api/annuaire/organisations?recherche=siret&departement=990');
    expect(reponse.status).toBe(HttpStatusCode.BadRequest);
  });

  it("recherche les organisations correspondantes grâce au service d'annuaire", async () => {
    let adaptateurAppele = false;
    let termeCherche;
    let departementCherche;
    const unAdaptateurRechercheEntreprise: AdaptateurRechercheEntreprise = {
      ...fauxAdaptateurRechercheEntreprise,
      rechercheOrganisations: async (
        terme: string,
        departement: string | null
      ): Promise<ResultatRechercheEntreprise[]> => {
        adaptateurAppele = true;
        termeCherche = terme;
        departementCherche = departement;
        return [
          {
            nom: 'un résultat',
            departement: '01',
            siret: '1234',
            codeTrancheEffectif: '01',
            codeRegion: 'FR-ARA',
            codeSecteur: 'D',
            estAssociation: false,
            estCollectivite: false,
            codeActivite: '6201Z',
          },
        ];
      },
    };
    serveur = creeServeur({
      ...configurationDeTestDuServeur,
      adaptateurRechercheEntreprise: unAdaptateurRechercheEntreprise,
    });

    await request(serveur).get('/api/annuaire/organisations?recherche=marecherche&departement=01');

    expect(adaptateurAppele).toBe(true);
    expect(termeCherche).toBe('marecherche');
    expect(departementCherche).toBe('01');
  });
});
