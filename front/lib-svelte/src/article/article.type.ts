export type EntréeTableDesMatières = {
  id: string;
  texte: string;
  profondeur: number;
};

const dateFrançaise = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris' });

export class Article {
  readonly contenu: string;
  readonly description: string;
  private readonly dateDeMiseÀJour: Date | undefined;
  private readonly dateDePublication: Date | undefined;
  readonly titre: string;
  readonly tableDesMatières: EntréeTableDesMatières[];
  constructor({
    contenu,
    description,
    dateDeMiseÀJour,
    dateDePublication,
    titre,
    tableDesMatières,
  }: {
    contenu: string;
    description: string;
    dateDeMiseÀJour?: Date;
    dateDePublication?: Date;
    titre: string;
    tableDesMatières: EntréeTableDesMatières[];
  }) {
    this.contenu = contenu;
    this.description = description;
    this.titre = titre;
    this.tableDesMatières = tableDesMatières;
    try {
      this.dateDeMiseÀJour = dateDeMiseÀJour ? new Date(dateDeMiseÀJour) : undefined;
    } catch {
      this.dateDeMiseÀJour = undefined;
    }
    try {
      this.dateDePublication = dateDePublication ? new Date(dateDePublication) : undefined;
    } catch {
      this.dateDePublication = undefined;
    }
  }

  publicationOuMiseÀJourFormattée(): string | undefined {
    if (!this.dateDePublication) {
      return undefined;
    }

    const publication = dateFrançaise.format(this.dateDePublication);
    if (this.dateDeMiseÀJour && this.dateDeMiseÀJour > this.dateDePublication) {
      const miseÀJour = dateFrançaise.format(this.dateDeMiseÀJour);
      if (miseÀJour !== publication) return `Mis à jour le ${miseÀJour}`;
    }
    return `Publié le ${publication}`;
  }
}
