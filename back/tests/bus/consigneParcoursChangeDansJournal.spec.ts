import { describe, expect, it, vi } from 'vitest';

import { consigneParcoursChangéDansJournal } from '@bus/consigneParcoursChangeDansJournal.js';
import { ParcoursChangé } from '@bus/evenements/parcoursChange.js';
import { AdaptateurHachage } from '@infra/adaptateurHachage.js';
import { adaptateurJournalMemoire } from '@infra/adaptateurJournal.js';

import { fauxAdaptateurHachage } from '../api/fauxObjets.js';
import { fabriqueAdaptateurHorloge } from '../infra/adaptateurHorlogePourLesTests.js';

describe("L'abonnement qui consigne l'évènement de changement de parcours dans le journal", () => {
  it("consigne l'évènement ParcoursChangé", async () => {
    const consigneÉvènement = vi.spyOn(adaptateurJournalMemoire, 'consigneEvenement');
    const adaptateurHorloge = fabriqueAdaptateurHorloge('2025-03-10T00:00:00Z');
    const suivi = {
      campagne: 'campagne_2026_NA',
      source: 'landing-parcours-securisation',
    };

    const adaptateurHachage: AdaptateurHachage = {
      ...fauxAdaptateurHachage,
      hache: (valeur) => `${valeur}-hacheHMAC`,
    };

    await consigneParcoursChangéDansJournal({
      adaptateurHorloge,
      adaptateurJournal: adaptateurJournalMemoire,
      adaptateurHachage,
    })(new ParcoursChangé('test@email', 'allégé', 'complet', 'prise-en-compte-mesure', suivi));

    expect(consigneÉvènement).toHaveBeenCalledExactlyOnceWith({
      type: 'PARCOURS_CHANGÉ',
      donnees: {
        idUtilisateur: 'test@email-hacheHMAC',
        parcoursPrécédent: 'allégé',
        parcours: 'complet',
        motif: 'prise-en-compte-mesure',
        suivi,
      },
      date: Temporal.Instant.from('2025-03-10T00:00:00Z'),
    });
  });
});
