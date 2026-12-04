import type { Server } from 'node:http';
import { creeServeur } from '@api/msc/index.js';
import { configurationDeTestDuServeur } from '#tests/support/fauxObjets';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

import { EntrepôtContactStatique } from '@infra/entrepotContactStatique.js';

describe('La ressource Contacts', () => {
  let serveur: Server;
  const entrepôtContact = new EntrepôtContactStatique();

  beforeEach(() => {
    serveur = creeServeur({ ...configurationDeTestDuServeur, entrepôtContact });
  });

  it('répond 200 avec les contacts régionaux, sectoriels et nationaux', async () => {
    const reponse = await request(serveur).get('/api/contacts');

    expect(reponse.status).toBe(HttpStatusCode.Ok);
    expect(reponse.body).toStrictEqual({
      regionaux: await entrepôtContact.régionaux(),
      sectoriels: await entrepôtContact.sectoriels(),
      nationaux: await entrepôtContact.nationaux(),
    });
  });
});
