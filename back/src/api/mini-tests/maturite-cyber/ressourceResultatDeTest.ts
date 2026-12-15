import { Router } from 'express';
import z from 'zod';

import { HttpStatusCode } from '@anssi-portail/axios';

import { MiniTest } from '@metier/mini-tests/mini-test.js';

import { valideParametresRequete } from '../../zod.js';

const typeTestMaturité = 'test-maturité' satisfies MiniTest;

const schemaParametresRessourceResultatDeTest = z.strictObject({ id: z.string() });

const ressourceResultatDeTest = () => {
  const routeur = Router();
  routeur.put('/:id', valideParametresRequete(schemaParametresRessourceResultatDeTest), (requete, reponse) => {
    reponse.redirect(
      HttpStatusCode.PermanentRedirect,
      `/api/mini-tests/${typeTestMaturité}/resultats/${requete.params.id as string}`
    );
  });
  return routeur;
};

export { ressourceResultatDeTest };
