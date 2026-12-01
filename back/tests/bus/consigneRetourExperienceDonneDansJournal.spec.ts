import { beforeEach, describe, expect, it, vi } from 'vitest';

import { consigneRetourExperienceDonneDansJournal } from '@bus/consigneRetourExperienceDonneDansJournal.js';
import { RetourExperienceDonne } from '@bus/evenements/retourExperienceDonne.js';
import { AdaptateurHachage } from '@infra/adaptateurHachage.js';
import { AdaptateurHorloge } from '@infra/adaptateurHorloge.js';
import { adaptateurJournalMemoire } from '@infra/adaptateurJournal.js';

import { fauxAdaptateurHachage } from '../api/fauxObjets.js';
import { fabriqueAdaptateurHorloge } from '../infra/adaptateurHorlogePourLesTests.js';

describe("L'abonnement qui consigne le don d'un retour d’expérience dans le journal", () => {
  let adaptateurHorloge: AdaptateurHorloge;
  let adaptateurHachage: AdaptateurHachage;

  const consigneEvenementDansJournal = () => {
    return consigneRetourExperienceDonneDansJournal({
      adaptateurJournal: adaptateurJournalMemoire,
      adaptateurHorloge,
      adaptateurHachage,
    });
  };

  beforeEach(() => {
    adaptateurHorloge = fabriqueAdaptateurHorloge();
    adaptateurHachage = {
      ...fauxAdaptateurHachage,
      hache: (valeur) => `${valeur}-hacheHMAC`,
    };
  });

  it('consigne un évènement de RetourExperienceDonne', async () => {
    const consigneÉvènement = vi.spyOn(adaptateurJournalMemoire, 'consigneEvenement');
    adaptateurHorloge = fabriqueAdaptateurHorloge('2025-03-10T00:00:00Z');

    await consigneEvenementDansJournal()(
      new RetourExperienceDonne({
        raison: 'pas-besoin',
        emailDeContact: 'jean@dupont.fr',
      })
    );

    expect(consigneÉvènement).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        type: 'RETOUR_EXPERIENCE_DONNE',
        donnees: expect.objectContaining({ raison: 'pas-besoin' }),
        date: Temporal.Instant.from('2025-03-10T00:00:00Z'),
      })
    );
  });

  it("hache l'email de l'utilisateur", async () => {
    const consigneÉvènement = vi.spyOn(adaptateurJournalMemoire, 'consigneEvenement');

    await consigneEvenementDansJournal()(
      new RetourExperienceDonne({
        raison: 'x',
        emailDeContact: 'jean@dupont.fr',
      })
    );

    expect(consigneÉvènement).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        donnees: expect.objectContaining({ idUtilisateur: 'jean@dupont.fr-hacheHMAC' }),
      })
    );
  });

  it("ne consigne pas d'email si celui-ci est absent", async () => {
    const consigneÉvènement = vi.spyOn(adaptateurJournalMemoire, 'consigneEvenement');

    await consigneEvenementDansJournal()(new RetourExperienceDonne({ raison: 'x' }));

    expect(consigneÉvènement).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        donnees: expect.objectContaining({ idUtilisateur: undefined }),
      })
    );
  });
});
