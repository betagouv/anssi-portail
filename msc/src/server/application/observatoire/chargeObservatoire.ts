import type { FiltresObservatoire } from '@metier/observatoire.js';
import type { ServiceObservatoire } from '@metier/serviceObservatoire.js';

export const chargeObservatoire =
  (serviceObservatoire: ServiceObservatoire) => async (filtres: FiltresObservatoire) => {
    const [projets, organisations] = await Promise.all([
      serviceObservatoire.donneesProjets(),
      serviceObservatoire.donneesOrganisations(filtres),
    ]);
    const menaceCyber = serviceObservatoire.donneesMenaceCyber();

    return { projets, organisations, menaceCyber };
  };
