type ÉlémentMesurable = { getBoundingClientRect(): Pick<DOMRect, 'top' | 'height'> };

export const ratioEspaceOccupé = ({
  top,
  hauteur,
  hauteurFenetre,
}: {
  top: number;
  hauteur: number;
  hauteurFenetre: number;
}) => {
  if (hauteurFenetre <= 0) return 0;
  const hauteurVisible = Math.min(top + hauteur, hauteurFenetre) - Math.max(top, 0);
  return Math.max(0, hauteurVisible) / hauteurFenetre;
};

export const élémentLePlusVisible = <T extends ÉlémentMesurable>(
  éléments: Iterable<T>,
  hauteurFenetre: number
): T | null => {
  let résultat: T | null = null;
  let maximum = 0;
  for (const élément of éléments) {
    const { top, height } = élément.getBoundingClientRect();
    const ratio = ratioEspaceOccupé({ top, hauteur: height, hauteurFenetre });
    if (ratio > maximum) {
      résultat = élément;
      maximum = ratio;
    }
  }
  return résultat;
};
