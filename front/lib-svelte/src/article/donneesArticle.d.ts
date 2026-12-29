export type EntréeTableDesMatières = {
  id: string;
  texte: string;
  profondeur: number;
};

export type DonnéesArticle = {
  contenu: string;
  description: string;
  dateDeMiseÀJour?: Date | string;
  dateDePublication?: Date | string;
  titre: string;
  tableDesMatières: EntréeTableDesMatières[];
};

export type RésuméArticleAPI = { id: string; slug: string; titre: string };
