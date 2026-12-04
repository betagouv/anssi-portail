export const parametresRepetes = (paramètres: URLSearchParams): Record<string, string | string[]> =>
  Object.fromEntries(
    [...new Set(paramètres.keys())].map((clé) => {
      const valeurs = paramètres.getAll(clé);
      return [clé, valeurs.length === 1 ? valeurs[0] : valeurs];
    })
  );
