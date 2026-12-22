import { describe, expect, it, vi } from 'vitest';

import { consignePssiTéléchargée } from '@bus/consignePssiTelechargee.js';
import { PssiTéléchargée } from '@bus/evenements/pssiTelechargee.js';
import { AdaptateurHachage } from '@infra/adaptateurHachage.js';
import { adaptateurJournalMemoire } from '@infra/adaptateurJournal.js';

import { fauxAdaptateurHachage } from '../api/fauxObjets.js';
import { fabriqueAdaptateurHorloge } from '../infra/adaptateurHorlogePourLesTests.js';

describe("L'abonnement qui consigne le téléchargement de la PSSI dans le journal", () => {
  it('consigne un évènement PssiTéléchargée', async () => {
    const adaptateurHorloge = fabriqueAdaptateurHorloge('2025-03-10T00:00:00Z');
    const adaptateurHachage: AdaptateurHachage = fauxAdaptateurHachage;

    const consigneÉvènement = vi.spyOn(adaptateurJournalMemoire, 'consigneEvenement');

    await consignePssiTéléchargée({
      adaptateurJournal: adaptateurJournalMemoire,
      adaptateurHorloge,
      adaptateurHachage,
    })(new PssiTéléchargée({ email: 'u1@example.com', parcours: 'allégé' }));

    expect(consigneÉvènement).toHaveBeenCalledExactlyOnceWith({
      type: 'PSSI_TÉLÉCHARGÉE',
      donnees: {
        idUtilisateur: 'u1@example.com-hache',
        parcours: 'allégé',
      },
      date: Temporal.Instant.from('2025-03-10T00:00:00Z'),
    });
  });
});
