import { readFile } from 'node:fs/promises';
import { fauxFournisseurDeChemin } from '#tests/support/fauxObjets';
import { describe, expect, it } from 'vitest';

import { ServiceRécompensesCyberDépart } from '@infra/recompenses-cyberdepart/serviceRecompensesCyberDepart.js';

describe('Le service de récompense Cyberdépart', () => {
  it('génère une bannière identique au snapshot', async () => {
    const service = new ServiceRécompensesCyberDépart(fauxFournisseurDeChemin);

    const bannière = await service.genereBanniere({ nomOrganisation: 'BetaGouv ANSSI' });
    const snapshot = await readFile(new URL('./snapshot-banniere.png', import.meta.url));

    expect(bannière.equals(snapshot)).toBeTruthy();
  });
});
