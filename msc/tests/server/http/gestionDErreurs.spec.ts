import { configurationDeTestDuServeur } from '#tests/support/fauxObjets';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';

import { creeServeur } from '@http/serveur.js';

describe('La gestion des erreurs HTTP', () => {
  it('contrôle la dernière IP transmise par la passerelle sans signaler les refus', async () => {
    const rapporteur = { erreur: vi.fn() };
    const serveur = creeServeur({
      ...configurationDeTestDuServeur,
      rapporteur,
      reseau: { ...configurationDeTestDuServeur.reseau, ipAutorisees: ['192.0.2.0/24'] },
    });
    await request(serveur).get('/').expect(401);
    await request(serveur).get('/').set('X-Forwarded-For', '192.0.2.1, 198.51.100.1').expect(401);
    await request(serveur).get('/').set('X-Forwarded-For', '198.51.100.1, 192.0.2.1').expect(200);
    expect(rapporteur.erreur).not.toHaveBeenCalled();
  });

  it('signale une erreur du serveur HTTP', async () => {
    const erreur = new Error('échec');
    const rapporteur = { erreur: vi.fn() };
    const serveur = creeServeur({
      ...configurationDeTestDuServeur,
      rapporteur,
      adaptateurEnvironnement: {
        ...configurationDeTestDuServeur.adaptateurEnvironnement,
        maintenance: {
          actif: () => {
            throw erreur;
          },
          detailsPreparation: () => undefined,
        },
      },
    });
    await request(serveur).get('/').expect(500);
    expect(rapporteur.erreur).toHaveBeenCalledExactlyOnceWith(erreur, 'Serveur HTTP');
  });
});
