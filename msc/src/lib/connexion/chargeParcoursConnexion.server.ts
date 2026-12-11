import { chargeNombreOrganisationsAccompagnées } from '$lib/passerelles/statistiquesDePage.server';

import { parcoursDepuisUrlRedirection } from './parcoursConnexion';

export const chargeParcoursConnexion = async ({ url, locals }: { url: URL; locals: App.Locals }) => {
  const destination = url.searchParams.get('urlRedirection');
  const parcours = parcoursDepuisUrlRedirection(destination);
  return {
    destination,
    parcours,
    organisationsAccompagnées:
      parcours === 'generique' ? undefined : await chargeNombreOrganisationsAccompagnées(locals),
  };
};
