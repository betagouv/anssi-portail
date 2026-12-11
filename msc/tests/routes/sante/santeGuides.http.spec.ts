import { configurationDeTestDuServeur } from '#tests/support/fauxObjets';
import { guideZeroTrust } from '#tests/support/objetsPretsALEmploi';
import { EntrepotGuideMemoire } from '#tests/support/persistance/entrepotGuideMemoire';
import request from 'supertest';
import { expect, it, vi } from 'vitest';

import { creeServeur } from '@http/serveur.js';

it('affiche la santé des guides de l’entrepôt sur la page santé', async () => {
  const entrepotGuide = new EntrepotGuideMemoire();
  const guide = guideZeroTrust();
  await entrepotGuide.ajoute(guide);
  const calculeSante = vi.fn().mockResolvedValue({
    guidesEnBonneSante: [],
    guidesAvecProbleme: [
      {
        id: guide.id,
        images: { '588': 'ok', origine: 'ok' },
        documents: [{ nom: 'document-manquant.pdf', etat: 'ko' }],
      },
    ],
  });
  const serveur = creeServeur({ ...configurationDeTestDuServeur, entrepotGuide, serviceSanteGuides: { calculeSante } });
  const réponse = await request(serveur).get('/sante').expect(200);
  expect(calculeSante).toHaveBeenCalledExactlyOnceWith([guide]);
  expect(réponse.text).toContain(guide.id);
  expect(réponse.text).toContain('document-manquant.pdf');
});
