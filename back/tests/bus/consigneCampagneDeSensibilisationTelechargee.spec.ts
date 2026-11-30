import { describe, expect, it, vi } from 'vitest';

import { consigneCampagneDeSensibilisationTéléchargéeDansJournal } from '@bus/consigneCampagneDeSensibilisationTelechargeeDansJournal.js';
import { CampagneDeSensibilisationTéléchargée } from '@bus/evenements/campagneDeSensibilisationTelechargee.js';
import { AdaptateurHachage } from '@infra/adaptateurHachage.js';
import { adaptateurJournalMemoire } from '@infra/adaptateurJournal.js';

import { fauxAdaptateurHachage } from '../api/fauxObjets.js';
import { fabriqueAdaptateurHorloge } from '../infra/adaptateurHorlogePourLesTests.js';

describe("L'abonnement qui consigne le téléchargement de la campagne de sensibilisation dans le journal", () => {
  it('consigne un évènement CampagneDeSensibilisationTéléchargée', async () => {
    const adaptateurHorloge = fabriqueAdaptateurHorloge('2025-03-10T00:00:00Z');
    const adaptateurHachage: AdaptateurHachage = fauxAdaptateurHachage;

    const consigneÉvènement = vi.spyOn(adaptateurJournalMemoire, 'consigneEvenement');

    await consigneCampagneDeSensibilisationTéléchargéeDansJournal({
      adaptateurJournal: adaptateurJournalMemoire,
      adaptateurHorloge,
      adaptateurHachage,
    })(new CampagneDeSensibilisationTéléchargée({ avecLogo: true, email: 'u1@example.com', parcours: 'allégé' }));

    expect(consigneÉvènement).toHaveBeenCalledExactlyOnceWith({
      type: 'CAMPAGNE_DE_SENSIBILISATION_TÉLÉCHARGÉE',
      donnees: {
        idUtilisateur: 'u1@example.com-hache',
        avecLogo: true,
        parcours: 'allégé',
      },
      date: Temporal.Instant.from('2025-03-10T00:00:00Z'),
    });
  });
});
