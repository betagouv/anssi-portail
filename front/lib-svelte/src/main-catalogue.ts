import { hydrate } from 'svelte';

import Catalogue from '@catalogue/Catalogue.svelte';
import type { ItemCyber } from '@catalogue/Catalogue.types';
import type { Guide } from '@catalogue/Guide.types';

const donnees = document.getElementById('donnees-items-cyber')!.textContent;
if (!donnees) throw new Error('Impossible de trouver les données du catalogue');

const { itemsCyber, guides } = JSON.parse(donnees) as {
  itemsCyber: ItemCyber[];
  guides: Guide[];
};

hydrate(Catalogue, {
  target: document.getElementById('catalogue')!,
  props: { itemsCyber, guides },
});
