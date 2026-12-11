import { fabriqueAdaptateurHorloge } from '#tests/support/infra/adaptateurHorlogePourLesTests';
import { describe, expect, it, vi } from 'vitest';

import { consigneUtilisateurConnecte } from '@bus/consigneUtilisateurConnecte.js';
import { UtilisateurConnecte } from '@bus/evenements/utilisateurConnecte.js';
import { adaptateurJournalMemoire } from '@infra/adaptateurJournal.js';

describe("L'abonnement qui consigne la connexion d'un utilisateur dans le journal", () => {
  it('consigne un évènement UtilisateurConnecte', async () => {
    const consigneÉvènement = vi.spyOn(adaptateurJournalMemoire, 'consigneEvenement');
    const adaptateurHorloge = fabriqueAdaptateurHorloge('2025-03-10T00:00:00Z');

    await consigneUtilisateurConnecte({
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
