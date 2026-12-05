import { présenteAccompagnement, présenteStatistiques } from './statistiquesMSC';

export const chargeNombreOrganisationsAccompagnées = async (locals: App.Locals) => {
  try {
    return présenteAccompagnement(await locals.chargeStatistiquesAccompagnement()).démarchesDeSécurisationArrondies;
  } catch (erreur) {
    locals.rapporteur.erreur(erreur, 'Chargement du nombre d’organisations accompagnées');
    return 0;
  }
};

export const chargeStatistiquesDePage = async ({ locals }: { locals: App.Locals }) => {
  try {
    return { statistiques: présenteStatistiques(await locals.chargeStatistiques()) };
  } catch (erreur) {
    locals.rapporteur.erreur(erreur, 'Chargement des statistiques du portail');
    return { statistiques: undefined };
  }
};
