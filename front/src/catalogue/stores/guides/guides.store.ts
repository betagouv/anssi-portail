import axios from 'axios';
import { writable } from 'svelte/store';

import { type Guide } from '../../Guide.types';
import { guidePourCarteItem } from '../../guides/guide';

const { subscribe, set } = writable<Guide[]>([]);

export const récupèreGuides = async () => {
  const reponseGuides = await axios.get<Guide[]>('/api/guides');
  return reponseGuides.data.map(guidePourCarteItem);
};

export const chargeGuidesDansLeStore = async () => {
  guidesStore.initialise(await récupèreGuides());
};

export const guidesStore = {
  subscribe,
  initialise: (guides: Guide[]) => {
    set([...guides]);
  },
};
