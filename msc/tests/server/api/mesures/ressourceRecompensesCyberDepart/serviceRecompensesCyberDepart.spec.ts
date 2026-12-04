import { readFile } from 'node:fs/promises';
import { ServiceRécompensesCyberDépart } from '@api/mesures/ressourceRecompensesCyberDepart/serviceRecompensesCyberDepart.js';
import { fauxFournisseurDeChemin } from '#tests/support/fauxObjets';
import { describe, expect, it } from 'vitest';

describe('Le service de récompense Cyberdépart', () => {
  it('génère une bannière identique au snapshot', async () => {
    const service = new ServiceRécompensesCyberDépart(fauxFournisseurDeChemin);

    const bannière = await service.genereBanniere({ nomOrganisation: 'BetaGouv ANSSI' });
    const snapshot = await readFile(new URL('./snapshot-banniere.png', import.meta.url));

    expect(bannière.equals(snapshot)).toBeTruthy();
  });
});
