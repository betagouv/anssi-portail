import { contenus } from '#server/application/contenus/contenus';
import { configurationDeTestDuServeur } from '#tests/support/fauxObjets';
import { beforeEach, describe, expect, it } from 'vitest';

import { EntrepôtContactStatique } from '@infra/entrepotContactStatique.js';

describe('Les contacts affichés sur le portail', () => {
  let service: ReturnType<typeof contenus>;
  const entrepôtContact = new EntrepôtContactStatique();

  beforeEach(() => {
    service = contenus({ ...configurationDeTestDuServeur, entrepôtContact });
  });

  it('regroupe les contacts régionaux, sectoriels et nationaux', async () => {
    const contacts = await service.chargeContacts();
    expect(contacts).toStrictEqual({
      regionaux: await entrepôtContact.régionaux(),
      sectoriels: await entrepôtContact.sectoriels(),
      nationaux: await entrepôtContact.nationaux(),
    });
  });
});
