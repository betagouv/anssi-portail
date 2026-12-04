import { fausseMessagerieInstantanee } from '#tests/support/fauxObjets';
import { describe, expect, it, vi } from 'vitest';

import { AvisMesureDonne } from '@bus/evenements/avisMesureDonne.js';
import { notifieCommentaireAvisMesureDonneDansMessagerie } from '@bus/notifieCommentaireAvisMesureDonneDansMessagerie.js';

describe("L'abonnement qui consigne un avis négatif sur une mesure dans la messagerie", () => {
  it('consigne un évènement AvisMesureDonne', async () => {
    const messagerieInstantanee = { ...fausseMessagerieInstantanee };
    const notificationAvisNégatif = vi.spyOn(messagerieInstantanee, 'notifieUnAvisNegatifSurUneMesure');
    await notifieCommentaireAvisMesureDonneDansMessagerie({ messagerieInstantanee })(
      new AvisMesureDonne({
        commentaire: 'Pas satisfait de cette mesure',
        idMesure: 'AUTH.5',
        idUtilisateur: 'jeanne.dupont@user.com-hache',
        parcours: 'allégé',
        retour: 'NEGATIF',
        titreMesure:
          'Activer la vérification en deux étapes ou un autre moyen de renforcement de la sécurité de l’accès aux comptes',
      })
    );

    expect(notificationAvisNégatif).toHaveBeenCalledExactlyOnceWith({
      commentaire: 'Pas satisfait de cette mesure',
      idMesure: 'AUTH.5',
      titreMesure:
        'Activer la vérification en deux étapes ou un autre moyen de renforcement de la sécurité de l’accès aux comptes',
    });
  });
});
