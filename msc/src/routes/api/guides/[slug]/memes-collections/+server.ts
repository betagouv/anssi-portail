import { ressourceJson } from '#server/ressourceJson';

import type { RequestHandler } from './$types';
import { schemaParametersRessourceGuidesMemesCollections } from './schema.server';

export const GET: RequestHandler = async ({ locals, params }) =>
  ressourceJson(
    schemaParametersRessourceGuidesMemesCollections.safeParse(params).success
      ? await locals.contenus.guidesDeMêmesCollections(params.slug)
      : undefined
  );
