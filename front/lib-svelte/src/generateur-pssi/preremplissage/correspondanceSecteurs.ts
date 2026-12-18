/**
 * Secteur NIS2 du formulaire déduit du secteur de l'organisation dans le profil (sections de la NAF et
 * `COLLECTIVITES`). Seules les correspondances sans ambiguïté sont retenues : les autres sections (eau et déchets,
 * numérique, recherche…) recouvrent plusieurs secteurs NIS2 et restent à choisir par la personne.
 */
export const secteurNis2ParCodeSecteur: Record<string, string> = {
  C: 'Fabrication (dispositifs médicaux, électronique, machines, véhicules…)',
  D: 'Énergie',
  H: 'Transports',
  K: 'Banque',
  O: 'Administration publique',
  Q: 'Santé',
  COLLECTIVITES: 'Administration publique',
};
