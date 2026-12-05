import type { EntrepotMesure } from '@metier/entrepotMesure.js';
import type { EntrepôtModule } from '@metier/EntrepotModule.js';
import type { Mesure } from '@metier/mesure.js';
import type { Utilisateur } from '@metier/utilisateur.js';

const présenteMesure = (mesure: Mesure, utilisateur?: Utilisateur) => ({
  ...mesure,
  exigences: structuredClone(mesure.exigences),
  estPriseEnCompte: utilisateur?.estPriseEnCompte(mesure) ?? false,
});

export const chargeMesure = async (entrepôt: EntrepotMesure, id: string, utilisateur?: Utilisateur) => {
  const mesure = await entrepôt.parId(id);
  return mesure && présenteMesure(mesure, utilisateur);
};

export const chargeModule = async (entrepôt: EntrepôtModule, id: number, utilisateur?: Utilisateur) => {
  const module = await entrepôt.parId(id);
  if (!module) return undefined;
  if (!utilisateur) return null;
  return {
    nom: module.nom,
    description: module.description,
    cibleBadge: module.cibleDéblocageBadgeCyberdépart(),
    mesures: module.mesures.toSorted((a, b) => a.ordre - b.ordre).map((mesure) => présenteMesure(mesure, utilisateur)),
  };
};

export const chargeParcoursComplet = async (entrepôt: EntrepôtModule, utilisateur?: Utilisateur) => {
  if (!utilisateur) return;
  const modules = await entrepôt.tous();
  return modules
    .toSorted((a, b) => a.id - b.id)
    .map((module) => ({
      id: module.id,
      nom: module.nom,
      description: module.description,
      nombreMesuresTotal: module.nombreDeMesures(),
      cibleBadge: module.cibleDéblocageBadgeCyberdépart(),
      nombreMesuresPrisesEnCompte: utilisateur.nombreDeMesuresPrisesEnCompte(module),
      mesures: module.mesures
        .toSorted((a, b) => a.ordre - b.ordre)
        .map((mesure) => présenteMesure(mesure, utilisateur)),
    }));
};
