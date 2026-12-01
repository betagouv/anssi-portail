import { describe, expect, it, vi } from 'vitest';

import { consigneParcoursAllégéTerminéDansJournal } from '@bus/consigneParcoursAllegeTermineDansJournal.js';
import { ParcoursAllégéTerminé } from '@bus/evenements/parcoursAllegeTermine.js';
import { AdaptateurHachage } from '@infra/adaptateurHachage.js';
import { adaptateurJournalMemoire } from '@infra/adaptateurJournal.js';

import { fauxAdaptateurHachage } from '../api/fauxObjets.js';
import { fabriqueAdaptateurHorloge } from '../infra/adaptateurHorlogePourLesTests.js';

describe("L'abonnement qui consigne l'événement de complétion du parcours allégé", () => {
  it("consigne l'événement ParcoursAllégéTerminé", async () => {
    const consigneÉvènement = vi.spyOn(adaptateurJournalMemoire, 'consigneEvenement');
    const adaptateurHorloge = fabriqueAdaptateurHorloge('2025-03-10T00:00:00Z');

    const adaptateurHachage: AdaptateurHachage = {
      ...fauxAdaptateurHachage,
      hache: (valeur) => `${valeur}-hacheHMAC`,
    };

    await consigneParcoursAllégéTerminéDansJournal({
      adaptateurHorloge,
      adaptateurJournal: adaptateurJournalMemoire,
      adaptateurHachage,
    })(new ParcoursAllégéTerminé('test@email'));

    expect(consigneÉvènement).toHaveBeenCalledExactlyOnceWith({
      type: 'PARCOURS_ALLÉGÉ_TERMINÉ',
      donnees: { idUtilisateur: 'test@email-hacheHMAC' },
      date: Temporal.Instant.from('2025-03-10T00:00:00Z'),
    });
  });
});
