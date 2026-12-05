import type { Utilisateur } from '@metier/utilisateur.js';
import { CampagneDeSensibilisationTéléchargée } from '@bus/evenements/campagneDeSensibilisationTelechargee.js';

import type { ConfigurationServeur } from '../../configurationServeur.js';

export const campagneTéléchargée =
  ({ busEvenements }: ConfigurationServeur) =>
  async (avecLogo: boolean, utilisateur?: Utilisateur) => {
    if (!utilisateur) return false;

    await busEvenements.publie(
      new CampagneDeSensibilisationTéléchargée({
        avecLogo,
        email: utilisateur.email,
        parcours: utilisateur.parcoursActuel() ?? undefined,
      })
    );
    return true;
  };
