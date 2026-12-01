import { describe, expect, it, vi } from 'vitest';

import { consigneMesureConsulteeDansJournal } from '@bus/consigneMesureConsulteeDansJournal.js';
import { MesureConsultee } from '@bus/evenements/mesureConsultee.js';
import { AdaptateurHachage } from '@infra/adaptateurHachage.js';
import { adaptateurJournalMemoire } from '@infra/adaptateurJournal.js';

import { fauxAdaptateurHachage } from '../api/fauxObjets.js';
import { fabriqueAdaptateurHorloge } from '../infra/adaptateurHorlogePourLesTests.js';

describe("L'abonnement qui consigne la consultation d'une mesure par un utilisateur dans le journal", () => {
  it('consigne un évènement MesureConsultee', async () => {
    const consigneÉvènement = vi.spyOn(adaptateurJournalMemoire, 'consigneEvenement');
    const adaptateurHorloge = fabriqueAdaptateurHorloge('2025-03-10T00:00:00Z');

    const adaptateurHachage: AdaptateurHachage = {
      ...fauxAdaptateurHachage,
      hache: (valeur) => `${valeur}-hacheHMAC`,
    };

    await consigneMesureConsulteeDansJournal({
      adaptateurJournal: adaptateurJournalMemoire,
      adaptateurHorloge,
      adaptateurHachage,
    })(new MesureConsultee('u1@example.com', 'AUTH.5'));

    expect(consigneÉvènement).toHaveBeenCalledExactlyOnceWith({
      type: 'MESURE_CONSULTEE',
      donnees: {
        idUtilisateur: 'u1@example.com-hacheHMAC',
        idMesure: 'AUTH.5',
      },
      date: Temporal.Instant.from('2025-03-10T00:00:00Z'),
    });
  });
});
