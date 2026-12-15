import { describe, expect, it, vi } from 'vitest';

import { consigneTestHameconnageTermine } from '@bus/consigneTestHameconnageTermine.js';
import { TestHameçonnageTerminé } from '@bus/evenements/testHameconnageTermine.js';
import { adaptateurJournalMemoire } from '@infra/adaptateurJournal.js';

import { fauxAdaptateurHachage } from '../api/fauxObjets.js';
import { fabriqueAdaptateurHorloge } from '../infra/adaptateurHorlogePourLesTests.js';

describe("L'abonnement qui consigne la fin du test d'hameçonnage dans le journal", () => {
  it('consigne un évènement TestHameçonnageTerminé pour un utilisateur identifié', async () => {
    const consigneÉvènement = vi.spyOn(adaptateurJournalMemoire, 'consigneEvenement');
    const adaptateurHorloge = fabriqueAdaptateurHorloge('2025-03-10T00:00:00Z');

    await consigneTestHameconnageTermine({
      adaptateurJournal: adaptateurJournalMemoire,
      adaptateurHorloge,
      adaptateurHachage: fauxAdaptateurHachage,
    })(
      new TestHameçonnageTerminé({
        idCorrélation: 'id-correlation',
        idResultatTest: 'id-resultat-test',
        email: 'u1@example.com',
        codeRegion: 'FR-IDF',
        codeSecteur: 'A',
        codeTrancheEffectif: '00',
        parcours: 'allégé',
      })
    );

    expect(consigneÉvènement).toHaveBeenCalledExactlyOnceWith({
      type: 'TEST_HAMECONNAGE_TERMINE',
      donnees: {
        idCorrélation: 'id-correlation',
        idResultatTest: 'id-resultat-test',
        idUtilisateur: 'u1@example.com-hache',
        codeRegion: 'FR-IDF',
        codeSecteur: 'A',
        codeTrancheEffectif: '00',
        parcours: 'allégé',
      },
      date: Temporal.Instant.from('2025-03-10T00:00:00Z'),
    });
  });

  it('consigne un évènement TestHameçonnageTerminé pour un utilisateur anonyme', async () => {
    const consigneÉvènement = vi.spyOn(adaptateurJournalMemoire, 'consigneEvenement');
    const adaptateurHorloge = fabriqueAdaptateurHorloge('2025-03-10T00:00:00Z');

    await consigneTestHameconnageTermine({
      adaptateurJournal: adaptateurJournalMemoire,
      adaptateurHorloge,
      adaptateurHachage: fauxAdaptateurHachage,
    })(
      new TestHameçonnageTerminé({
        idCorrélation: 'id-correlation',
        idResultatTest: 'id-resultat-test',
      })
    );

    expect(consigneÉvènement).toHaveBeenCalledExactlyOnceWith({
      type: 'TEST_HAMECONNAGE_TERMINE',
      donnees: {
        idCorrélation: 'id-correlation',
        idResultatTest: 'id-resultat-test',
      },
      date: Temporal.Instant.from('2025-03-10T00:00:00Z'),
    });
  });
});
