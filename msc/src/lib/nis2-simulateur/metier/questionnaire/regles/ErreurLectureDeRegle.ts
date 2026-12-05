import { Erreur } from '../../../../erreur.js';

export class ErreurLectureDeRegle extends Erreur {
  constructor(valeurErreur: string, typeDeSpecification: string) {
    super(`La valeur ${valeurErreur} est invalide pour la règle ${typeDeSpecification}`);
  }
}
