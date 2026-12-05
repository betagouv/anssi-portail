import type { Mesure, Module } from '$lib/parcours-securisation/mesures/mesure';

export class ConstructeurDeMesure {
  private id: string = '';
  private titre: string = '';
  private phraseAccroche: string = '';
  private explications: string = '';
  private actionPrioritaire: string = '';
  private actionFacileAFaire: string = '';
  private ordre: number = 0;
  private idModule = 0;
  private nomModule = '';
  private estPriseEnCompte = false;

  avecLId(id: string) {
    this.id = id;
    return this;
  }

  avecLeTitre(titre: string) {
    this.titre = titre;
    return this;
  }

  avecLaPhraseAccroche(phraseAccroche: string) {
    this.phraseAccroche = phraseAccroche;
    return this;
  }

  avecLesExplications(explications: string) {
    this.explications = explications;
    return this;
  }

  avecLActionPrioritaire(actionPrioritaire: string) {
    this.actionPrioritaire = actionPrioritaire;
    return this;
  }

  avecLActionFacileAFaire(actionFacileAFaire: string) {
    this.actionFacileAFaire = actionFacileAFaire;
    return this;
  }

  avecLOrdre(ordre: number) {
    this.ordre = ordre;
    return this;
  }

  avecIdModule(idModule: number) {
    this.idModule = idModule;
    return this;
  }

  avecNomModule(nomModule: string) {
    this.nomModule = nomModule;
    return this;
  }

  avecPriseEnCompte(priseEnCompte: boolean) {
    this.estPriseEnCompte = priseEnCompte;
    return this;
  }

  construis(): Mesure {
    return {
      id: this.id,
      titre: this.titre,
      phraseAccroche: this.phraseAccroche,
      explications: this.explications,
      actionPrioritaire: this.actionPrioritaire,
      actionFacileAFaire: this.actionFacileAFaire,
      ordre: this.ordre,
      risques: [],
      liens: [],
      exigences: [],
      idModule: this.idModule,
      nomModule: this.nomModule,
      procédures: [],
      estPriseEnCompte: this.estPriseEnCompte,
    };
  }
}

export class ConstructeurDeModule {
  private id: number = 999;
  private nom: string = '';
  private description: string = '';
  private mesures: Mesure[] = [];

  avecLId(id: number): this {
    this.id = id;
    return this;
  }
  avecLeNom(nom: string): this {
    this.nom = nom;
    return this;
  }

  avecLaDescription(description: string): this {
    this.description = description;
    return this;
  }

  avecLesMesure(mesures: Mesure[]): this {
    this.mesures = [...mesures];
    return this;
  }

  construis(): Module {
    return {
      id: this.id,
      description: this.description,
      nom: this.nom,
      mesures: this.mesures,
      nombreMesuresPrisesEnCompte: this.mesures.filter((m) => m.estPriseEnCompte).length,
      nombreMesuresTotal: this.mesures.length,
    };
  }
}
