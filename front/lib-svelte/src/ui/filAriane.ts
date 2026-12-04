import { decodeHTML } from 'entities';

import { espaceConnectéActivé } from '@plateforme/environnement';

type Branche = {
  nom: string;
  lien: string;
};

type Segment = {
  id: string;
  label: string;
  href: string;
};

export type PropriétésFilAriane = {
  parents?: Branche[];
  feuille: string;
};

export const fabriqueFilAriane = (propriétés: PropriétésFilAriane | undefined, connecté = false): Segment[] => {
  if (!propriétés) return [];

  const premièreBranche: Branche =
    espaceConnectéActivé && connecté
      ? { nom: 'Tableau de bord', lien: '/tableau-de-bord' }
      : { nom: 'Accueil', lien: '/' };

  return [premièreBranche, ...(propriétés.parents ?? []), { nom: propriétés.feuille, lien: '' }].map(
    ({ nom, lien }, index) => ({ id: `noeud-${index}`, label: decodeHTML(nom), href: lien })
  );
};
