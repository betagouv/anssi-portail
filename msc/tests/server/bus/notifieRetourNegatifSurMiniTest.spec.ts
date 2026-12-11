import { fausseMessagerieInstantanee } from '#tests/support/fauxObjets';
import { describe, expect, it, vi } from 'vitest';

import { RetourMiniTestDonné } from '@bus/evenements/retourMiniTestDonne.js';
import { notifieUnRetourNégatifSurMiniTest } from '@bus/notifieRetourNegatifSurMiniTest.js';

describe("L'abonnement qui notifie un retour de test de maturité négatif", () => {
  it('consigne un évènement retour test maturité pour un retour négatif', async () => {
    const messagerieInstantanee = { ...fausseMessagerieInstantanee };
    const notifieUnRetourNégatif = vi.spyOn(messagerieInstantanee, 'notifieUnRetourNégatifSurMiniTest');
    await notifieUnRetourNégatifSurMiniTest({ messagerieInstantanee })(
      new RetourMiniTestDonné({
        miniTest: 'test-maturité',
        commentaire: "J'aime pas",
        retour: 'NEGATIF',
      })
    );

    expect(notifieUnRetourNégatif).toHaveBeenCalledExactlyOnceWith({
      miniTest: 'test-maturité',
      commentaire: "J'aime pas",
    });
  });

  it('ne consigne un évènement pour un retour positif', async () => {
    const messagerieInstantanee = {
      ...fausseMessagerieInstantanee,
    };
    const notifieUnRetourNégatif = vi.spyOn(messagerieInstantanee, 'notifieUnRetourNégatifSurMiniTest');
    await notifieUnRetourNégatifSurMiniTest({ messagerieInstantanee })(
      new RetourMiniTestDonné({
        miniTest: 'test-maturité',
        commentaire: "J'aime",
        retour: 'POSITIF',
      })
    );

    expect(notifieUnRetourNégatif).not.toHaveBeenCalled();
  });
});
