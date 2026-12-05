import type { ItemCyber } from '$lib/catalogue/Catalogue.types';
import type { Guide } from '$lib/catalogue/Guide.types';
import { guidePourCarteItem } from '$lib/catalogue/guides/guide';
import { itemsCyber } from '$lib/fiches/registre';

import { listeItemsFavoris } from './listeItemsFavoris';

export const chargeItemsFavoris = async (ids: string[], contenus: App.Locals['contenus']) => {
  const guides = ids.some((id) => id.startsWith('/guides/'))
    ? (((await contenus.guidesPubliés([])) ?? []) as Guide[])
    : [];
  return listeItemsFavoris(ids, itemsCyber as ItemCyber[], guides.map(guidePourCarteItem));
};
