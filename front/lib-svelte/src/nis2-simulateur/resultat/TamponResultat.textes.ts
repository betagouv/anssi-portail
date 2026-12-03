import type { TypeEntite } from '../../../../../back/src/metier/nis2-simulateur/Regulation.definitions';
import type { RégulationEntité } from '../../../../../back/src/metier/nis2-simulateur/RegulationEntite.valeurs';

export const titres: Record<RégulationEntité, Record<TypeEntite, string>> = {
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
  Incertain: {
    EntiteEssentielle: "Votre entité relève de la compétence d'un autre État membre vis-à-vis de NIS&nbsp;2",
    EntiteImportante: "Votre entité relève de la compétence d'un autre État membre vis-à-vis de NIS&nbsp;2",
    EnregistrementUniquement: "Votre entité relève de la compétence d'un autre État membre vis-à-vis de NIS&nbsp;2",
    AutreEtatMembreUE: "Votre entité relève de la compétence d'un autre État membre vis-à-vis de NIS&nbsp;2",
  },
};

const indicatifEtChangeant = `Ce résultat se base sur les éléments saisis et est
strictement indicatif et susceptible d'évoluer dans le
cadre de l'adoption prochaine des textes législatifs et réglementaires
de transposition de la directive NIS&nbsp;2.`;

const indicatifSeulement = `Ce résultat se base sur les éléments saisis et est
strictement indicatif.`;

export const description: Record<RégulationEntité, string> = {
  Regule: indicatifEtChangeant,
  NonRegule: indicatifEtChangeant,
  Incertain: indicatifSeulement,
};
