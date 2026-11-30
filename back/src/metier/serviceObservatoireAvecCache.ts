import { Cache } from '@infra/cache.js';

import { DonneesObservatoireOrganisations, DonneesObservatoireProjets, FiltresObservatoire } from './observatoire.js';
import { ServiceObservatoire } from './serviceObservatoire.js';

const APRÈS_LA_SYNCHRONISATION_DE_NUIT = { expireChaqueJourÀ: { heure: 3, fuseauHoraire: 'Europe/Paris' } };
const CLEF_CACHE_PROJETS = 'projets';

const clefDesFiltres = ({ region, departement, secteurActivite, typesOrganisation = [] }: FiltresObservatoire) =>
  JSON.stringify([region, departement, secteurActivite, [...new Set(typesOrganisation)].toSorted()]);

export class ServiceObservatoireAvecCache extends ServiceObservatoire {
  private readonly cacheProjets = new Cache<DonneesObservatoireProjets>(APRÈS_LA_SYNCHRONISATION_DE_NUIT);
  private readonly cacheOrganisations = new Cache<DonneesObservatoireOrganisations>(APRÈS_LA_SYNCHRONISATION_DE_NUIT);

  override donneesProjets(): Promise<DonneesObservatoireProjets> {
    return this.cacheProjets.get(CLEF_CACHE_PROJETS, () => super.donneesProjets());
  }

  override donneesOrganisations(filtres: FiltresObservatoire): Promise<DonneesObservatoireOrganisations> {
    return this.cacheOrganisations.get(clefDesFiltres(filtres), () => super.donneesOrganisations(filtres));
  }
}
