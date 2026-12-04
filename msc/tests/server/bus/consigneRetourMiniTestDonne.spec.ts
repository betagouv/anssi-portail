import { fabriqueAdaptateurHorloge } from '#tests/support/infra/adaptateurHorlogePourLesTests';
import { describe, expect, it, vi } from 'vitest';

import { MiniTest } from '@metier/mini-tests/mini-test.js';
import { consigneRetourMiniTestDonné } from '@bus/consigneRetourMiniTestDonne.js';
import { RetourMiniTestDonné } from '@bus/evenements/retourMiniTestDonne.js';
import { adaptateurJournalMemoire } from '@infra/adaptateurJournal.js';

describe("L'abonnement qui consigne l'évènement de retour de test de maturité", () => {
  it.each([
    { miniTest: 'test-maturité' as MiniTest, expected: { type: 'RETOUR_TEST_MATURITE_DONNE' } },
    { miniTest: 'vrai-faux' as MiniTest, expected: { type: 'RETOUR_TEST_VRAI_FAUX_DONNÉ' } },
    { miniTest: 'hameconnage' as MiniTest, expected: { type: 'RETOUR_TEST_HAMECONNAGE_DONNÉ' } },
  ])(`consigne l'évènement $miniTest`, async ({ miniTest, expected }) => {
    const consigneÉvènement = vi.spyOn(adaptateurJournalMemoire, 'consigneEvenement');
    const adaptateurHorloge = fabriqueAdaptateurHorloge('2025-03-10T00:00:00Z');

    await consigneRetourMiniTestDonné({
      adaptateurHorloge,
      adaptateurJournal: adaptateurJournalMemoire,
    })(new RetourMiniTestDonné({ miniTest, commentaire: 'un commentaire', retour: 'NEGATIF' }));

    expect(consigneÉvènement).toHaveBeenCalledExactlyOnceWith({
      type: expected.type,
      donnees: { retour: 'NEGATIF', commentaire: 'un commentaire' },
      date: Temporal.Instant.from('2025-03-10T00:00:00Z'),
    });
  });
});
