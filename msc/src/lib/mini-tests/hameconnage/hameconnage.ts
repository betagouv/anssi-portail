export type MailHameçonnage = {
  id: string;
  expediteur: {
    nom: string;
    mail: string;
  };
  destinataire: string;
  objet: string;
  heuresMinutesRéception: string;
  réponseUtilisateur?: 'bonne' | 'mauvaise';
  type: 'Légitime' | 'Hameçonnage';
  logo: {
    acronyme: string;
    couleurFond: string;
    couleurTexte: string;
  };
};
