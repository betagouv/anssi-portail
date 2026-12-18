import axios from 'axios';
import { get, writable } from 'svelte/store';

import { verifieResultatTestARevendiquer } from '@mini-tests/maturite-cyber/resultats/resultatTest';

export type Profil = {
  prenom: string;
  nom: string;
  email: string;
  siret: string;
  estAgentAnssi: boolean;
  idListeFavoris: string;
  codeDepartement: string | undefined;
  codeRegion: string | undefined;
  codeActivite: string | undefined;
  nomOrganisation?: string;
  codeSecteur?: string;
  peutGererLesGuides: boolean;
  parcoursSecurisation: {
    parcoursActuel: 'complet' | 'allégé' | null;
  };
  idDernièreMesurePriseEnCompte?: string;
};

const { subscribe, set } = writable<Profil | undefined>(undefined);

const { subscribe: subscribeProfilChargé, set: setProfilChargé } = writable<boolean>(false);

// import.meta.env.VITE_API_URL n'est défini que pour les builds webc-externes (voir leurs
// scripts build:*) : dans ce contexte, l'utilisateur est toujours anonyme, donc pas de profil à
// récupérer, et l'appel relatif /api/profil ciblerait de toute façon le mauvais serveur une fois
// le composant embarqué sur un site tiers.
if (typeof window !== 'undefined' && !import.meta.env.VITE_API_URL) {
  axios
    .get<Profil>('/api/profil')
    .then(async ({ data: profil }) => {
      if (profil.email) {
        set(profil);
        await verifieResultatTestARevendiquer();
        return;
      }
      set(undefined);
    })
    .catch(() => set(undefined))
    .finally(() => setProfilChargé(true));
}

export const profilStore = {
  subscribe,
  utilisateurEstConnecte: (): boolean => !!get(profilStore)?.email,
};

export const profilChargé = {
  subscribe: subscribeProfilChargé,
};
