import { getContext, setContext } from 'svelte';
import { toStore } from 'svelte/store';

export const initialiseFavorisDePage = (lisIds: () => string[]) => {
  let ids = $derived(lisIds());
  const favoris = {
    subscribe: toStore(() => ids).subscribe,
    ajoute: (id: string) => {
      ids = [...ids, id];
    },
    retire: (id: string) => {
      ids = ids.filter((favori) => favori !== id);
    },
  };
  return setContext('favorisMSC', favoris);
};

export const utiliseFavoris = () => getContext<ReturnType<typeof initialiseFavorisDePage>>('favorisMSC');
