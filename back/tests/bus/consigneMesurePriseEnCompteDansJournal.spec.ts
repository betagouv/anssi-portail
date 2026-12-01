import { describe, expect, it, vi } from 'vitest';

import { consigneMesurePriseEnCompteDansJournal } from '@bus/consigneMesurePriseEnCompteDansJournal.js';
import { MesurePriseEnCompte } from '@bus/evenements/mesurePriseEnCompte.js';
import { AdaptateurHachage } from '@infra/adaptateurHachage.js';
import { adaptateurJournalMemoire } from '@infra/adaptateurJournal.js';

import { fauxAdaptateurHachage } from '../api/fauxObjets.js';
import { fabriqueAdaptateurHorloge } from '../infra/adaptateurHorlogePourLesTests.js';

describe("L'abonnement qui consigne la prise en compte d'une mesure par un utilisateur dans le journal", () => {
  it('consigne un évènement MesurePriseEnCompte', async () => {
    const consigneÉvènement = vi.spyOn(adaptateurJournalMemoire, 'consigneEvenement');
    const adaptateurHorloge = fabriqueAdaptateurHorloge('2025-03-10T00:00:00Z');

    const adaptateurHachage: AdaptateurHachage = {
      ...fauxAdaptateurHachage,
      hache: (valeur) => `${valeur}-hacheHMAC`,
    };

    await consigneMesurePriseEnCompteDansJournal({
      adaptateurJournal: adaptateurJournalMemoire,
      adaptateurHorloge,
      adaptateurHachage,
    })(new MesurePriseEnCompte('u1@example.com', 'AUTH.5', 10, 2, 'allégé'));

    expect(consigneÉvènement).toHaveBeenCalledExactlyOnceWith({
      type: 'MESURE_PRISE_EN_COMPTE',
      donnees: {
        idMesure: 'AUTH.5',
        idUtilisateur: 'u1@example.com-hacheHMAC',
        nombreDeMesures: 10,
        parcours: 'allégé',
        position: 2,
      },
      date: Temporal.Instant.from('2025-03-10T00:00:00Z'),
    });
  });
});
