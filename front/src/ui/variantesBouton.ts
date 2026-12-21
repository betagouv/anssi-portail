export const variantesBouton = {
  primaire: 'primary',
  'primaire-inverse': 'inverted-primary',
  secondaire: 'secondary',
  'secondaire-inverse': 'inverted-secondary',
  tertiaire: 'tertiary',
  'tertiaire-sans-bordure': 'tertiary-no-outline',
} as const;

export type TypeBouton = keyof typeof variantesBouton;
