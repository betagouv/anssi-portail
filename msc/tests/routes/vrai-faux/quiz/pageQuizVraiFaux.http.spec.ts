import { configurationDeTestDuServeur } from '#tests/support/fauxObjets';
import { questionVraieFaussePME } from '#tests/support/objetsPretsALEmploi';
import { EntrepôtQuestionVraieFausseMémoire } from '#tests/support/persistance/entrepotQuestionVraieFausseMemoire';
import request from 'supertest';
import { expect, it } from 'vitest';

import { creeServeur } from '@http/serveur.js';

it('affiche la première question du quiz dès le rendu serveur', async () => {
  const entrepôtQuestionVraieFausse = new EntrepôtQuestionVraieFausseMémoire();
  await entrepôtQuestionVraieFausse.ajoute(questionVraieFaussePME);
  const serveur = creeServeur({ ...configurationDeTestDuServeur, entrepôtQuestionVraieFausse });

  const réponse = await request(serveur).get('/vrai-faux/quiz').expect(200);

  expect(réponse.text).toMatch(/<h2[^>]*>Les grandes entreprises sont les principales victimes des rançongiciels/);
});
