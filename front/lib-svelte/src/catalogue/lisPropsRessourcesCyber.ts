import type { ItemCyber, OrdreParBesoin } from './Catalogue.types';
import type { CollectionGuideLien, Guide } from './Guide.types';

export type PropsRessourcesCyber = {
  itemsCyber: ItemCyber[];
  guides: Guide[];
  ordreParBesoin: OrdreParBesoin;
  collectionsGuides?: CollectionGuideLien[];
};

export const lisPropsRessourcesCyber = (id: string) => {
  const cible = document.getElementById(id);
  const données = cible?.getAttribute('data-props');
  if (!cible || !données) throw new Error(`Props des ressources cyber absentes pour #${id}`);

  const props: Partial<PropsRessourcesCyber> | null = JSON.parse(données);
  if (!Array.isArray(props?.itemsCyber) || !Array.isArray(props.guides) || !props.ordreParBesoin) {
    throw new Error(`Props des ressources cyber invalides pour #${id}`);
  }

  return {
    cible,
    itemsCyber: props.itemsCyber,
    guides: props.guides,
    ordreParBesoin: props.ordreParBesoin,
    collectionsGuides: props.collectionsGuides,
  };
};
