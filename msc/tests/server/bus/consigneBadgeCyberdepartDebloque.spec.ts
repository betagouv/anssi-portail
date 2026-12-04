import { fauxAdaptateurHachage } from '#tests/support/fauxObjets';
import { fabriqueAdaptateurHorloge } from '#tests/support/infra/adaptateurHorlogePourLesTests';
import { describe, expect, it, vi } from 'vitest';

import { consigneBadgeCyberdépartDébloqué } from '@bus/consigneBadgeCyberdepartDebloque.js';
import { BadgeCyberdépartDébloqué } from '@bus/evenements/badgeCyberdepartDebloque.js';
import { AdaptateurHachage } from '@infra/adaptateurHachage.js';
import { adaptateurJournalMemoire } from '@infra/adaptateurJournal.js';

describe("L'abonnement qui consigne le déblocage du badge cyberdépart par un utilisateur dans le journal", () => {
  it('consigne un évènement ModuleTermine', async () => {
    const consigneÉvènement = vi.spyOn(adaptateurJournalMemoire, 'consigneEvenement');
    const adaptateurHorloge = fabriqueAdaptateurHorloge('2025-03-10T00:00:00Z');

    const adaptateurHachage: AdaptateurHachage = {
      ...fauxAdaptateurHachage,
      hache: (valeur) => `${valeur}-hacheHMAC`,
    };

    await consigneBadgeCyberdépartDébloqué({
      adaptateurJournal: adaptateurJournalMemoire,
      adaptateurHorloge,
      adaptateurHachage,
    })(new BadgeCyberdépartDébloqué('u1@example.com', 8, 10));

    expect(consigneÉvènement).toHaveBeenCalledExactlyOnceWith({
      type: 'BADGE_CYBERDEPART_DEBLOQUE',
      donnees: {
        idUtilisateur: 'u1@example.com-hacheHMAC',
        nombreMesuresActuel: 8,
        nombreMesuresTotal: 10,
      },
      date: Temporal.Instant.from('2025-03-10T00:00:00Z'),
    });
  });
});
