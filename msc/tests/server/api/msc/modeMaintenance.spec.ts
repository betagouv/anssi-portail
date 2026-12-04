import { creeServeur } from '@api/msc/index.js';
import { configurationDeTestDuServeur, fauxAdaptateurEnvironnement } from '#tests/support/fauxObjets';
import request from 'supertest';
import { describe, it } from 'vitest';

describe('Lorsque l’application est en maintenance', () => {
  it('sert les ressources statiques et renvoie la page de maintenance sur les routes migrées', async () => {
    const serveur = creeServeur({
      ...configurationDeTestDuServeur,
      adaptateurEnvironnement: {
        ...fauxAdaptateurEnvironnement,
        maintenance: { actif: () => true, detailsPreparation: () => undefined },
      },
    });

    await request(serveur).get('/assets/styles/site.css').expect(200);
    await request(serveur).get('/_app/version.json').expect('Content-Type', /json/u).expect(200);
    await request(serveur).get('/mentions-legales').expect('Content-Type', /html/u).expect(503);
  });
});
