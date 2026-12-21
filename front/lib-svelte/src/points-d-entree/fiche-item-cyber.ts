import { captureException } from '@sentry/browser';
import axios from 'axios';
import { hydrate } from 'svelte';

import type { ItemCyber as DonnéesItemCyber } from '@catalogue/Catalogue.types';
import ItemCyber from '@catalogue/items-cyber/ItemCyber.svelte';

const hydrateLaFiche = async () => {
  const nom = window.location.pathname.split('/').at(-1);
  const { data: item } = await axios.get<DonnéesItemCyber>(`/api/items-cyber/${nom}`);
  hydrate(ItemCyber, {
    target: document.getElementById('fiche-item-cyber')!,
    props: { item },
  });
};

hydrateLaFiche().catch(captureException);
