import { Request, Response, Router } from 'express';
import * as z from 'zod';

import { HttpStatusCode } from '@anssi-portail/axios';

import { TYPES_ORGANISATION } from '@metier/observatoire.js';

import { ConfigurationServeur } from './configurationServeur.js';
import { filetRouteAsynchrone } from './middlewares/middleware.js';
import { schemas } from './schemas.js';
import { corpsVide, valideCorpsRequete } from './zod.js';

const schemaFiltres = z.strictObject({
  region: schemas.geographie.region().optional(),
  departement: schemas.geographie.departement().optional(),
  secteurActivite: schemas.organisation.secteur().optional(),
  typesOrganisation: z
    .string()
    .transform((types) => types.split(','))
    .pipe(z.array(z.enum(TYPES_ORGANISATION)))
    .optional(),
});

export const ressourceObservatoire = ({ serviceObservatoire }: ConfigurationServeur) => {
  const routeur = Router();
  routeur.get(
    '/',
    valideCorpsRequete(corpsVide),
    filetRouteAsynchrone(async (requete: Request, reponse: Response) => {
      const filtres = schemaFiltres.safeParse(requete.query);
      if (!filtres.success) {
        reponse.status(HttpStatusCode.BadRequest).send(z.flattenError(filtres.error));
        return;
      }

      const [projets, organisations] = await Promise.all([
        serviceObservatoire.donneesProjets(),
        serviceObservatoire.donneesOrganisations(filtres.data),
      ]);
      const menaceCyber = serviceObservatoire.donneesMenaceCyber();

      reponse.send({ projets, organisations, menaceCyber });
    })
  );
  return routeur;
};
