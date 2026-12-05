import { writable } from 'svelte/store';

import axios from '@anssi-portail/axios';

import { type Guide, type GuideDocumentaire } from '../../Guide.types';
import { guidePourCarteItem } from '../../guides/guide';

const { subscribe, set } = writable<Guide[]>([]);

export const chargeGuidesDansLeStore = async () => {
  const reponseGuides = await axios.get<GuideDocumentaire[]>('/api/guides');
  const guides = reponseGuides.data.map(guidePourCarteItem);
  guidesStore.initialise(guides);
};

export const guidesStore = {
  subscribe,
  initialise: (guides: Guide[]) => {
    set([...guides]);
  },
};
