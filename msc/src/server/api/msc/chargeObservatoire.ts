import * as z from 'zod';

import { TYPES_ORGANISATION } from '@metier/observatoire.js';
import { parametresRepetes } from '@http/parametresRepetes.js';

import { ConfigurationServeur } from '../../configurationServeur.js';
import { schemas } from '../../http/schemas.js';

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

export const chargeObservatoire =
  (serviceObservatoire: ConfigurationServeur['serviceObservatoire']) => async (paramètres: URLSearchParams) => {
    const filtres = schemaFiltres.safeParse(parametresRepetes(paramètres));
    if (!filtres.success) return { erreurs: z.flattenError(filtres.error) };

    const [projets, organisations] = await Promise.all([
      serviceObservatoire.donneesProjets(),
      serviceObservatoire.donneesOrganisations(filtres.data),
    ]);
    const menaceCyber = serviceObservatoire.donneesMenaceCyber();

    return { données: { projets, organisations, menaceCyber } };
  };
