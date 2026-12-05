import type { Utilisateur } from '@metier/utilisateur.js';
import { MiseAJourFavorisUtilisateur } from '@bus/miseAJourFavorisUtilisateur.js';

import type { ConfigurationServeur } from '../../configurationServeur.js';
import { schemaRessourceFavorisPartages } from './idListeFavoris.js';

export const favoris = ({ entrepotFavori, entrepotUtilisateur, busEvenements }: ConfigurationServeur) => {
  const idsDeFavoris = async (utilisateur: Utilisateur) =>
    (await entrepotFavori.tousCeuxDeUtilisateur(utilisateur)).map((favori) => favori.idItemCyber);

  return {
    liste: async (utilisateur?: Utilisateur) =>
      utilisateur ? { ids: await idsDeFavoris(utilisateur), idListeFavoris: utilisateur.idListeFavoris } : undefined,
    ajoute: async (idItemCyber: string, utilisateur?: Utilisateur) => {
      if (!utilisateur) return false;

      await entrepotFavori.ajoute({ idItemCyber, utilisateur });
      await busEvenements.publie(new MiseAJourFavorisUtilisateur({ utilisateur }));
      return true;
    },
    retire: async (id: string, utilisateur?: Utilisateur) => {
      if (!utilisateur) return false;

      await entrepotFavori.retire({ idItemCyber: id, utilisateur });
      await busEvenements.publie(new MiseAJourFavorisUtilisateur({ utilisateur }));
      return true;
    },
    partage: async (id: string) => {
      if (!schemaRessourceFavorisPartages.safeParse({ id }).success) return;
      const utilisateur = await entrepotUtilisateur.parIdListeFavoris(id);
      if (utilisateur) return { prenom: utilisateur.prenom, favorisPartages: await idsDeFavoris(utilisateur) };
    },
  };
};
