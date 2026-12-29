import { describe, expect, it } from 'vitest';

import { fabriqueChargeurs } from '@infra/enrichissement/chargeurs.js';
import { EntrepôtContactStatique } from '@infra/entrepotContactStatique.js';

import { configurationDeTestDuServeur } from '../../api/fauxObjets.js';

describe('Le chargeur de props des contacts', () => {
  const entrepôtContact = new EntrepôtContactStatique();
  const { contacts } = fabriqueChargeurs({ ...configurationDeTestDuServeur, entrepôtContact });

  it('fournit tous les contacts sur /contacts', async () => {
    const props = await contacts('/contacts');

    expect(props).toStrictEqual({
      contactsInitiaux: {
        regionaux: await entrepôtContact.régionaux(),
        sectoriels: await entrepôtContact.sectoriels(),
        nationaux: await entrepôtContact.nationaux(),
      },
    });
  });

  it('fournit aussi la région demandée sur /contacts/fr-bre', async () => {
    const props = await contacts('/contacts/fr-bre');

    expect(props).toMatchObject({ regionInitiale: 'FR-BRE' });
  });

  it('ne fournit rien pour une autre page', async () => {
    expect(await contacts('/financements')).toBeUndefined();
  });
});
