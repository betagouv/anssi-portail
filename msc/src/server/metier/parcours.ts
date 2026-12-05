const nomsParcours = ['complet', 'allégé'] as const;

export type Parcours = (typeof nomsParcours)[number];

export function estUnParcours(nomDeParcours: string | undefined): nomDeParcours is Parcours {
  return Boolean(nomsParcours.find((p) => p === nomDeParcours));
}

export type MotifChangementParcours = 'prise-en-compte-mesure' | 'visite-page-mesure' | 'visite-page-module';
