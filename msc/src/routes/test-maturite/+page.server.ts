import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
  const code = url.searchParams.get('session-groupe');
  if (code) {
    return {
      session: {
        code,
        organisateur: url.searchParams.has('organisateur'),
        existe: await locals.maturité.vérifieSession(code),
      },
    };
  }
  try {
    const { compteurs } = await locals.miniTests.compteursEtRéactions();
    return { nombreOrganisations: compteurs.MaturiteCyber };
  } catch (erreur) {
    locals.rapporteur.erreur(erreur, 'Chargement du compteur de tests de maturité');
    return { nombreOrganisations: 0 };
  }
};
