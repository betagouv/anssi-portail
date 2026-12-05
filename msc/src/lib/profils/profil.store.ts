import { getContext } from 'svelte';
import { writable, type Readable } from 'svelte/store';

import axios from '@anssi-portail/axios';

import { verifieResultatTestARevendiquer } from '$lib/mini-tests/maturite-cyber/resultatTest';

import type { Profil, ProfilNavigation } from './profil';

export type { Profil } from './profil';

const { subscribe, set } = writable<Profil | undefined>(undefined);

// import.meta.env.VITE_API_URL n'est défini que pour les builds webc-externes (voir leurs
// scripts build:*) : dans ce contexte, l'utilisateur est toujours anonyme, donc pas de profil à
// récupérer, et l'appel relatif /api/profil ciblerait de toute façon le mauvais serveur une fois
// le composant embarqué sur un site tiers.
export const chargeProfilComplet = () =>
  axios
    .get<Profil>('/api/profil')
    .then(async ({ data: profil }) => {
      if (profil.email) {
        set(profil);
        if (!import.meta.env.MSC_SVELTEKIT) await verifieResultatTestARevendiquer();
        return;
      }
      set(undefined);
    })
    .catch(() => {
      set(undefined);
    });

if (typeof window !== 'undefined' && !import.meta.env.MSC_SVELTEKIT && !import.meta.env.VITE_API_URL) {
  void chargeProfilComplet();
}

export const profilStore = { subscribe };

export const utiliseProfil = () => getContext<Readable<ProfilNavigation | undefined>>('profilMSC') ?? profilStore;
