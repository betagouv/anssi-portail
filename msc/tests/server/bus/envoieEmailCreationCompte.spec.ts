import { fauxAdaptateurEmail } from '#tests/support/fauxObjets';
import { describe, expect, it, vi } from 'vitest';

import { envoieEmailCreationCompte } from '@bus/envoieEmailCreationCompte.js';
import { CompteCree } from '@bus/evenements/compteCree.js';

describe("L'abonnement qui envoie un email de création de compte", () => {
  it('envoie un email de bienvenue', async () => {
    const adaptateurEmail = { ...fauxAdaptateurEmail };
    const envoiEmailBienvenue = vi.spyOn(adaptateurEmail, 'envoieEmailBienvenue');

    await envoieEmailCreationCompte({ adaptateurEmail })(
      new CompteCree({
        email: 'jeanne.dupond@mail.fr',
        prenom: 'Jeanne',
        nom: 'Dupont',
        infoLettre: true,
        pixelDeSuiviAccepté: true,
      })
    );

    expect(envoiEmailBienvenue).toHaveBeenCalledExactlyOnceWith({
      email: 'jeanne.dupond@mail.fr',
      prenom: 'Jeanne',
    });
  });
});
