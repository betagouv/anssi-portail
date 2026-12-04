import type { Server } from 'node:http';
import { creeServeur } from '@api/msc/index.js';
import { configurationDeTestDuServeur, fauxAdaptateurEnvironnement } from '#tests/support/fauxObjets';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

import { AdaptateurEnvironnement } from '@infra/adaptateurEnvironnement.js';

describe('Le bandeau de maintenance', () => {
  let serveur: Server;
  let adaptateurEnvironnement: AdaptateurEnvironnement;

  beforeEach(() => {
    adaptateurEnvironnement = { ...fauxAdaptateurEnvironnement };
    serveur = creeServeur({
      ...configurationDeTestDuServeur,
      adaptateurEnvironnement,
    });
  });

  it("affiche le jour et l'heure de la maintenance en préparation", async () => {
    adaptateurEnvironnement.maintenance = {
      actif: () => false,
      detailsPreparation: () => 'Vendredi 20 juin - 13h à 14h',
    };

    const reponse = await request(serveur).get('/mentions-legales').expect(HttpStatusCode.Ok);

    expect(reponse.text).toContain('Vendredi 20 juin');
    expect(reponse.text).toContain('13h à 14h');
  });

  it('reste masqué en l’absence de maintenance prévue', async () => {
    adaptateurEnvironnement.maintenance = {
      actif: () => false,
      detailsPreparation: () => undefined,
    };

    const reponse = await request(serveur).get('/mentions-legales').expect(HttpStatusCode.Ok);

    expect(reponse.text).not.toContain('id="maintenance"');
  });
});
