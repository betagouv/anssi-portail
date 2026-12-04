import { fauxAdaptateurHachage } from '#tests/support/fauxObjets';
import { fabriqueAdaptateurHorloge } from '#tests/support/infra/adaptateurHorlogePourLesTests';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { consigneAvisUtilisateurDonne } from '@bus/consigneAvisUtilisateurDonne.js';
import { AvisUtilisateurDonne } from '@bus/evenements/avisUtilisateurDonne.js';
import { AdaptateurHachage } from '@infra/adaptateurHachage.js';
import { AdaptateurHorloge } from '@infra/adaptateurHorloge.js';
import { adaptateurJournalMemoire } from '@infra/adaptateurJournal.js';

describe("L'abonnement qui consigne le don d'un avis utilisateur dans le journal", () => {
  let adaptateurHorloge: AdaptateurHorloge;
  let adaptateurHachage: AdaptateurHachage;

  const consigneEvenement = () => {
    return consigneAvisUtilisateurDonne({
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

  it('consigne un évènement de AvisUtilisateurDonne', async () => {
    const consigneÉvènement = vi.spyOn(adaptateurJournalMemoire, 'consigneEvenement');
    adaptateurHorloge = fabriqueAdaptateurHorloge('2025-03-10T00:00:00Z');

    await consigneEvenement()(
      new AvisUtilisateurDonne({
        niveauDeSatisfaction: 2,
        emailDeContact: 'jean@dupont.fr',
      })
    );

    expect(consigneÉvènement).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        type: 'AVIS_UTILISATEUR_DONNE',
        donnees: expect.objectContaining({ niveauDeSatisfaction: 2 }),
        date: Temporal.Instant.from('2025-03-10T00:00:00Z'),
      })
    );
  });

  it("hache l'email de l'utilisateur", async () => {
    const consigneÉvènement = vi.spyOn(adaptateurJournalMemoire, 'consigneEvenement');

    await consigneEvenement()(
      new AvisUtilisateurDonne({
        niveauDeSatisfaction: 2,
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

    await consigneEvenement()(
      new AvisUtilisateurDonne({
        niveauDeSatisfaction: 2,
      })
    );

    expect(consigneÉvènement).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        donnees: expect.objectContaining({ idUtilisateur: undefined }),
      })
    );
  });
});
