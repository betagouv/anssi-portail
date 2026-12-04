import { CodesPrecisionsPointsAttention, type ResultatEligibilite } from '../Regulation.definitions.js';
import type { SpecificationTexte } from './FormatDesSpecificationsCSV.js';
import { ErreurLectureDeRegle } from './regles/ErreurLectureDeRegle.js';
import { RegleActivites } from './regles/RegleActivites.js';
import { RegleEntiteOSE } from './regles/RegleEntiteOSE.js';
import { RegleEtablissementPrincipal } from './regles/RegleEtablissementPrincipal.js';
import { RegleFournitureDeServicesNumerique } from './regles/RegleFournitureDeServicesNumerique.js';
import { RegleLocalisation } from './regles/RegleLocalisation.js';
import { RegleSecteurs } from './regles/RegleSecteurs.js';
import { RegleSousSecteurs } from './regles/RegleSousSecteurs.js';
import { RegleTaille } from './regles/RegleTaille.js';
import { RegleTypeDeStructure } from './regles/RegleTypeDeStructure.js';
import { estValeurVide, Specifications, type Regle } from './Specifications.js';

export class FabriqueDeSpecifications {
  transforme(texte: SpecificationTexte): Specifications {
    const regles: Regle[] = [
      RegleEntiteOSE.nouvelle(texte),
      RegleLocalisation.nouvelle(texte),
      RegleTypeDeStructure.nouvelle(texte),
      RegleTaille.nouvelle(texte),
      RegleSecteurs.nouvelle(texte),
      RegleSousSecteurs.nouvelle(texte),
      RegleActivites.nouvelle(texte),
      RegleFournitureDeServicesNumerique.nouvelle(texte),
      RegleEtablissementPrincipal.nouvelle(texte),
    ].filter((s) => s !== undefined) as Regle[];

    const resultat = this.transformeResultat(texte);

    return new Specifications(regles, resultat, texte['Code']);
  }

  private transformeResultat(texte: SpecificationTexte): ResultatEligibilite {
    const valeur = texte['Resultat'];

    const pointsAttention = this.getPointsAttention(texte);

    if (valeur === 'Régulée EE')
      return {
        regulation: 'Regule',
        typeEntite: 'EntiteEssentielle',
        pointsAttention,
      };

    if (valeur === 'Régulée EI')
      return {
        regulation: 'Regule',
        typeEntite: 'EntiteImportante',
        pointsAttention,
      };

    if (valeur === 'Régulée, enregistrement seul')
      return {
        regulation: 'Regule',
        typeEntite: 'EnregistrementUniquement',
        pointsAttention,
      };

    if (valeur === 'Régulée, sans précision EE/EI')
      return {
        regulation: 'Regule',
        typeEntite: 'AutreEtatMembreUE',
        pointsAttention,
      };

    if (valeur === 'Non régulée')
      return {
        regulation: 'NonRegule',
        typeEntite: 'AutreEtatMembreUE', // Le type est sans importance ici.
        pointsAttention,
      };

    throw new ErreurLectureDeRegle(valeur, 'Resultat');
  }

  private getPointsAttention = (texte: SpecificationTexte): ResultatEligibilite['pointsAttention'] => {
    const valeur = texte["Points d'attention"];

    if (estValeurVide(valeur)) return { precisions: [] };

    const nettoyees = valeur.split(',').map((v) => v.trim().replace('#', ''));

    const inconnus = nettoyees.filter((v) => !CodesPrecisionsPointsAttention.includes(v));
    if (inconnus.length > 0) throw new ErreurLectureDeRegle(inconnus.join(','), "Points d'attention");

    return { precisions: nettoyees };
  };
}
