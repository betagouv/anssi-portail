import { describe, expect, it, vi } from 'vitest';

import { consigneMAJFavorisUtilisateurDansJournal } from '@bus/consigneMAJFavorisUtilisateurDansJournal.js';
import { MiseAJourFavorisUtilisateur } from '@bus/miseAJourFavorisUtilisateur.js';
import { AdaptateurHachage } from '@infra/adaptateurHachage.js';
import { adaptateurJournalMemoire } from '@infra/adaptateurJournal.js';

import { fauxAdaptateurHachage } from '../api/fauxObjets.js';
import { jeanneDupont } from '../api/objetsPretsALEmploi.js';
import { fabriqueAdaptateurHorloge } from '../infra/adaptateurHorlogePourLesTests.js';
import { EntrepotFavoriMemoire } from '../persistance/entrepotFavoriMemoire.js';

describe("L'abonnement qui consigne la mise à jour des favoris de l'utilisateur dans le journal", () => {
  it('consigne un évènement de MAJFavorisUtilisateur', async () => {
    const consigneÉvènement = vi.spyOn(adaptateurJournalMemoire, 'consigneEvenement');
    const adaptateurHorloge = fabriqueAdaptateurHorloge('2025-04-16T00:00:00Z');

    const adaptateurHachage: AdaptateurHachage = {
      ...fauxAdaptateurHachage,
      hache: (valeur) => `${valeur}-hacheHMAC`,
    };

    const entrepotFavori = new EntrepotFavoriMemoire();
    await entrepotFavori.ajoute({
      utilisateur: jeanneDupont,
      idItemCyber: 'groupe/id',
    });
    await entrepotFavori.ajoute({
      utilisateur: jeanneDupont,
      idItemCyber: 'groupe/id-2',
    });

    await consigneMAJFavorisUtilisateurDansJournal({
      adaptateurJournal: adaptateurJournalMemoire,
      adaptateurHorloge,
      adaptateurHachage,
      entrepotFavori,
    })(
      new MiseAJourFavorisUtilisateur({
        utilisateur: jeanneDupont,
      })
    );

    expect(consigneÉvènement).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        type: 'MISE_A_JOUR_FAVORIS_UTILISATEUR',
        donnees: expect.objectContaining({ idUtilisateur: 'jeanne.dupont@user.com-hacheHMAC' }),
        date: Temporal.Instant.from('2025-04-16T00:00:00Z'),
      })
    );
    expect(consigneÉvènement.mock.lastCall?.[0]).toHaveProperty('donnees.listeIdFavoris.length', 2);
  });
});
