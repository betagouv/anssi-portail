import { fauxAdaptateurHachage } from '#tests/support/fauxObjets';
import { fabriqueAdaptateurHorloge } from '#tests/support/infra/adaptateurHorlogePourLesTests';
import { describe, expect, it, vi } from 'vitest';

import { consigneParcoursRejoint } from '@bus/consigneParcoursRejoint.js';
import { ParcoursRejoint } from '@bus/evenements/parcoursRejoint.js';
import { AdaptateurHachage } from '@infra/adaptateurHachage.js';
import { adaptateurJournalMemoire } from '@infra/adaptateurJournal.js';

describe("L'abonnement qui consigne l'évènement de rattachement à un parcours dans le journal", () => {
  it("consigne l'évènement ParcoursRejoint", async () => {
    const consigneÉvènement = vi.spyOn(adaptateurJournalMemoire, 'consigneEvenement');
    const adaptateurHorloge = fabriqueAdaptateurHorloge('2025-03-10T00:00:00Z');

    const adaptateurHachage: AdaptateurHachage = {
      ...fauxAdaptateurHachage,
      hache: (valeur) => `${valeur}-hacheHMAC`,
    };

    const suivi = {
      campagne: 'campagne_2026_NA',
      source: 'landing-parcours-securisation',
    };

    await consigneParcoursRejoint({
      adaptateurHorloge,
      adaptateurJournal: adaptateurJournalMemoire,
      adaptateurHachage,
    })(new ParcoursRejoint('test@email', 'complet', 'prise-en-compte-mesure', suivi));

    expect(consigneÉvènement).toHaveBeenCalledExactlyOnceWith({
      type: 'PARCOURS_REJOINT',
      donnees: { idUtilisateur: 'test@email-hacheHMAC', parcours: 'complet', motif: 'prise-en-compte-mesure', suivi },
      date: Temporal.Instant.from('2025-03-10T00:00:00Z'),
    });
  });
});
