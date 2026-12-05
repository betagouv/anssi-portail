import type { Utilisateur } from '@metier/utilisateur.js';
import { CampagneDeSensibilisationTéléchargée } from '@bus/evenements/campagneDeSensibilisationTelechargee.js';
import { valideLeCorpsJSON } from '@http/corpsJson.js';

import type { ConfigurationServeur } from '../../configurationServeur.js';
import { schémaCorpsRessourceÉvènements } from './ressourceEvenements.schema.js';

export const campagneTéléchargée =
  ({ busEvenements }: ConfigurationServeur) =>
  async (requête: Request, utilisateur?: Utilisateur) => {
    const validation = await valideLeCorpsJSON(requête, schémaCorpsRessourceÉvènements);
    if ('erreur' in validation) return validation.erreur;
    if (!utilisateur) return new Response('Internal Server Error', { status: 500 });

    await busEvenements.publie(
      new CampagneDeSensibilisationTéléchargée({
        avecLogo: validation.données.avecLogo,
        email: utilisateur.email,
        parcours: utilisateur.parcoursActuel() ?? undefined,
      })
    );
    return new Response('Created', { status: 201 });
  };
