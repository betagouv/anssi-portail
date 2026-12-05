import type { Utilisateur } from '@metier/utilisateur.js';
import { MiseAJourFavorisUtilisateur } from '@bus/miseAJourFavorisUtilisateur.js';
import { valideLeCorpsJSON } from '@http/corpsJson.js';

import type { ConfigurationServeur } from '../../configurationServeur.js';
import { schemaParametersRessourceFavori } from '../favoris/ressourceFavori.schema.js';
import { schemaRessourceFavoris } from '../favoris/ressourceFavoris.schema.js';
import { schemaRessourceFavorisPartages } from '../favoris/ressourceFavorisPartages.schema.js';

export const favoris = ({ entrepotFavori, entrepotUtilisateur, busEvenements }: ConfigurationServeur) => {
  const idsDeFavoris = async (utilisateur: Utilisateur) =>
    (await entrepotFavori.tousCeuxDeUtilisateur(utilisateur)).map((favori) => favori.idItemCyber);

  return {
    liste: async (utilisateur?: Utilisateur) =>
      utilisateur ? { ids: await idsDeFavoris(utilisateur), idListeFavoris: utilisateur.idListeFavoris } : undefined,
    ajoute: async (requête: Request, utilisateur?: Utilisateur) => {
      const résultat = await valideLeCorpsJSON(requête, schemaRessourceFavoris);
      if ('erreur' in résultat) return résultat.erreur;
      if (!utilisateur) return new Response('Internal Server Error', { status: 500 });

      await entrepotFavori.ajoute({ idItemCyber: résultat.données.idItemCyber, utilisateur });
      await busEvenements.publie(new MiseAJourFavorisUtilisateur({ utilisateur }));
      return new Response('Created', { status: 201 });
    },
    retire: async (id: string, utilisateur?: Utilisateur) => {
      if (!schemaParametersRessourceFavori.safeParse({ id }).success) return new Response('Not Found', { status: 404 });
      if (!utilisateur) return new Response('Internal Server Error', { status: 500 });

      await entrepotFavori.retire({ idItemCyber: id, utilisateur });
      await busEvenements.publie(new MiseAJourFavorisUtilisateur({ utilisateur }));
      return new Response('OK');
    },
    partage: async (id: string) => {
      if (!schemaRessourceFavorisPartages.safeParse({ id }).success) return;
      const utilisateur = await entrepotUtilisateur.parIdListeFavoris(id);
      if (utilisateur) return { prenom: utilisateur.prenom, favorisPartages: await idsDeFavoris(utilisateur) };
    },
  };
};
