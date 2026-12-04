import type { TypeEntité } from '../../../../../back/src/metier/nis2-simulateur/Regulation.definitions';
import type { RégulationEntité } from '../../../../../back/src/metier/nis2-simulateur/RegulationEntite.valeurs';

export const titres: Record<RégulationEntité, Record<TypeEntité, string>> = {
  Regule: {
    EntiteEssentielle: `Votre entité sera régulée par NIS&nbsp;2 en tant qu'Entité Essentielle (EE)`,
    EntiteImportante: `Votre entité sera régulée par NIS&nbsp;2 en tant qu'Entité Importante (EI)`,
    EnregistrementUniquement: `Votre entité sera régulée par NIS&nbsp;2 avec pour seule nécessité de s'enregistrer`,
    AutreEtatMembreUE: 'Votre entité sera régulée par NIS&nbsp;2',
  },
  NonRegule: {
    EntiteEssentielle: 'Votre entité ne sera pas régulée par NIS&nbsp;2',
    EntiteImportante: 'Votre entité ne sera pas régulée par NIS&nbsp;2',
    EnregistrementUniquement: 'Votre entité ne sera pas régulée par NIS&nbsp;2',
    AutreEtatMembreUE: 'Votre entité ne sera pas régulée par NIS&nbsp;2',
  },
};

export const description = `Ce résultat se base sur les éléments saisis et est
strictement indicatif et susceptible d'évoluer dans le
cadre de l'adoption prochaine des textes législatifs et réglementaires
de transposition de la directive NIS&nbsp;2.`;
