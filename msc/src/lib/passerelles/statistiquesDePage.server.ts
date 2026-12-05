import { présenteStatistiques } from './statistiquesMSC';

export const chargeStatistiquesDePage = async ({ locals }: { locals: App.Locals }) => {
  try {
    return { statistiques: présenteStatistiques(await locals.chargeStatistiques()) };
  } catch (erreur) {
    locals.rapporteur.erreur(erreur, 'Chargement des statistiques du portail');
    return { statistiques: undefined };
  }
};
