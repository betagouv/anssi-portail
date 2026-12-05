import { configurationDeTestDuServeur } from '#tests/support/fauxObjets';
import request from 'supertest';
import { expect, it } from 'vitest';

import { creeServeur } from '@http/serveur.js';

it('fournit les départements au formulaire de création de compte sans organisation', async () => {
  const serveur = creeServeur({
    ...configurationDeTestDuServeur,
    adaptateurJWT: {
      ...configurationDeTestDuServeur.adaptateurJWT,
      decode: () => ({ prenom: 'Jeanne', nom: 'Dupont' }),
    },
  });
  const réponse = await request(serveur).get('/creation-compte?token=inscription').expect(200);
  expect(réponse.text).toContain('Ain');
  expect(réponse.text).toContain('Aisne');
});
