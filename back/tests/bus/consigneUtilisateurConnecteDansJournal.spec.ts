import { describe, expect, it, vi } from 'vitest';

import { consigneUtilisateurConnecteDansJournal } from '@bus/consigneUtilisateurConnecteDansJournal.js';
import { UtilisateurConnecte } from '@bus/evenements/utilisateurConnecte.js';
import { adaptateurJournalMemoire } from '@infra/adaptateurJournal.js';

import { fabriqueAdaptateurHorloge } from '../infra/adaptateurHorlogePourLesTests.js';

describe("L'abonnement qui consigne la connexion d'un utilisateur dans le journal", () => {
  it('consigne un évènement UtilisateurConnecte', async () => {
    const consigneÉvènement = vi.spyOn(adaptateurJournalMemoire, 'consigneEvenement');
    const adaptateurHorloge = fabriqueAdaptateurHorloge('2025-03-10T00:00:00Z');

    await consigneUtilisateurConnecteDansJournal({
      adaptateurJournal: adaptateurJournalMemoire,
      adaptateurHorloge,
    })(new UtilisateurConnecte('u1@example.com-hache', true));

    expect(consigneÉvènement).toHaveBeenCalledExactlyOnceWith({
      type: 'UTILISATEUR_CONNECTE',
      donnees: {
        idUtilisateur: 'u1@example.com-hache',
        connexionAvecMFA: true,
      },
      date: Temporal.Instant.from('2025-03-10T00:00:00Z'),
    });
  });
});
