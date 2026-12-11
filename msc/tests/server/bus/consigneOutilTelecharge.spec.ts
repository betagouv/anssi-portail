import { fauxAdaptateurHachage } from '#tests/support/fauxObjets';
import { fabriqueAdaptateurHorloge } from '#tests/support/infra/adaptateurHorlogePourLesTests';
import { jeanneDupont } from '#tests/support/objetsPretsALEmploi';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { consigneOutilTéléchargé } from '@bus/consigneOutilTelecharge.js';
import { OutilTéléchargé } from '@bus/evenements/outilTelecharge.js';
import { AdaptateurHachage } from '@infra/adaptateurHachage.js';
import { AdaptateurHorloge } from '@infra/adaptateurHorloge.js';
import { adaptateurJournalMemoire } from '@infra/adaptateurJournal.js';

describe("L'abonnement qui consigne le téléchargement d'un outil dans le journal", () => {
  let adaptateurHorloge: AdaptateurHorloge;
  let adaptateurHachage: AdaptateurHachage;

  beforeEach(() => {
    adaptateurHorloge = fabriqueAdaptateurHorloge();
    adaptateurHachage = {
      ...fauxAdaptateurHachage,
      hache: (valeur) => `${valeur}-hacheHMAC`,
    };
  });

  it("consigne un évènement d' OutilTéléchargé ", async () => {
    const consigneÉvènement = vi.spyOn(adaptateurJournalMemoire, 'consigneEvenement');
    adaptateurHorloge = fabriqueAdaptateurHorloge('2025-03-10T00:00:00Z');

    await consigneOutilTéléchargé({
      adaptateurJournal: adaptateurJournalMemoire,
      adaptateurHorloge,
      adaptateurHachage,
    })(new OutilTéléchargé(jeanneDupont.email, 'modele-annuaire-de-crise.xlsx'));

    expect(consigneÉvènement).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        type: 'OUTIL_TÉLÉCHARGÉ',
        donnees: expect.objectContaining({ outil: 'modele-annuaire-de-crise.xlsx' }),
      })
    );
  });

  it("hache l'email de l'utilisateur", async () => {
    const consigneÉvènement = vi.spyOn(adaptateurJournalMemoire, 'consigneEvenement');

    await consigneOutilTéléchargé({
      adaptateurJournal: adaptateurJournalMemoire,
      adaptateurHorloge,
      adaptateurHachage,
    })(new OutilTéléchargé(jeanneDupont.email, 'modele-annuaire-de-crise.xlsx'));

    expect(consigneÉvènement).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        donnees: expect.objectContaining({ idUtilisateur: 'jeanne.dupont@user.com-hacheHMAC' }),
      })
    );
  });
});
