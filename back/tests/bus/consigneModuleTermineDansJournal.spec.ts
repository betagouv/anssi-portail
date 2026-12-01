import { describe, expect, it, vi } from 'vitest';

import { consigneModuleTerminéDansJournal } from '@bus/consigneModuleTerminéDansJournal.js';
import { ModuleTermine } from '@bus/evenements/moduleTermine.js';
import { AdaptateurHachage } from '@infra/adaptateurHachage.js';
import { adaptateurJournalMemoire } from '@infra/adaptateurJournal.js';

import { fauxAdaptateurHachage } from '../api/fauxObjets.js';
import { fabriqueAdaptateurHorloge } from '../infra/adaptateurHorlogePourLesTests.js';

describe("L'abonnement qui consigne la complétion d'un module par un utilisateur dans le journal", () => {
  it('consigne un évènement ModuleTermine', async () => {
    const consigneÉvènement = vi.spyOn(adaptateurJournalMemoire, 'consigneEvenement');
    const adaptateurHorloge = fabriqueAdaptateurHorloge('2025-03-10T00:00:00Z');

    const adaptateurHachage: AdaptateurHachage = {
      ...fauxAdaptateurHachage,
      hache: (valeur) => `${valeur}-hacheHMAC`,
    };

    await consigneModuleTerminéDansJournal({
      adaptateurJournal: adaptateurJournalMemoire,
      adaptateurHorloge,
      adaptateurHachage,
    })(new ModuleTermine('u1@example.com', 1, 'Cyberdépart', 'allégé'));

    expect(consigneÉvènement).toHaveBeenCalledExactlyOnceWith({
      type: 'MODULE_TERMINE',
      donnees: {
        idUtilisateur: 'u1@example.com-hacheHMAC',
        idModule: 1,
        nomModule: 'Cyberdépart',
        parcours: 'allégé',
      },
      date: Temporal.Instant.from('2025-03-10T00:00:00Z'),
    });
  });
});
