import { fauxAdaptateurEmail } from '#tests/support/fauxObjets';
import { describe, expect, it, vi } from 'vitest';

import { creeContactBrevo } from '@bus/creeContactBrevo.js';
import { CompteCree } from '@bus/evenements/compteCree.js';

describe("L'abonnement qui crée un contact Brevo", () => {
  it('crée un contact dans Brevo', async () => {
    const adaptateurEmail = { ...fauxAdaptateurEmail };
    const créationContact = vi.spyOn(adaptateurEmail, 'creeContactBrevo');

    await creeContactBrevo({ adaptateurEmail })(
      new CompteCree({
        email: 'jeanne.dupond@mail.fr',
        prenom: 'Jeanne',
        nom: 'Dupont',
        infoLettre: true,
        pixelDeSuiviAccepté: true,
        telephone: '0123456789',
      })
    );

    expect(créationContact).toHaveBeenCalledExactlyOnceWith({
      email: 'jeanne.dupond@mail.fr',
      prenom: 'Jeanne',
      nom: 'Dupont',
      infoLettre: true,
      pixelDeSuiviAccepté: true,
      telephone: '0123456789',
    });
  });
});
