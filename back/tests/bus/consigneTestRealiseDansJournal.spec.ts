import { describe, expect, it, vi } from 'vitest';

import { consigneTestRealiseDansJournal } from '@bus/consigneTestRealiseDansJournal.js';
import { TestRealise } from '@bus/evenements/testRealise.js';
import { adaptateurJournalMemoire } from '@infra/adaptateurJournal.js';

import { fabriqueAdaptateurHorloge } from '../infra/adaptateurHorlogePourLesTests.js';

describe("L'abonnement qui consigne la réalisation d'un test dans le journal", () => {
  it('consigne un évènement de NouveauTestRealise', async () => {
    const consigneÉvènement = vi.spyOn(adaptateurJournalMemoire, 'consigneEvenement');
    const adaptateurHorloge = fabriqueAdaptateurHorloge('2025-03-10T00:00:00Z');

    await consigneTestRealiseDansJournal({
      adaptateurJournal: adaptateurJournalMemoire,
      adaptateurHorloge,
    })(
      new TestRealise({
        region: 'FR-20R',
        reponses: {
          'prise-en-compte-risque': 2,
          pilotage: 2,
          budget: 5,
          'ressources-humaines': 3,
          'adoption-solutions': 2,
          posture: 3,
        },
        secteur: 'A',
        tailleOrganisation: '00',
        idResultatTest: 'ef3dc8c7-beed-4bd7-a475-409515c28a0c',
      })
    );

    expect(consigneÉvènement).toHaveBeenCalledExactlyOnceWith({
      type: 'TEST_REALISE',
      donnees: {
        region: 'FR-20R',
        reponses: {
          'prise-en-compte-risque': 2,
          pilotage: 2,
          budget: 5,
          'ressources-humaines': 3,
          'adoption-solutions': 2,
          posture: 3,
        },
        secteur: 'A',
        tailleOrganisation: '00',
        idResultatTest: 'ef3dc8c7-beed-4bd7-a475-409515c28a0c',
      },
      date: Temporal.Instant.from('2025-03-10T00:00:00Z'),
    });
  });
});
