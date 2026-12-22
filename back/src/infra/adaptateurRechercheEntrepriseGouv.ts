import axios, { AxiosError } from '@anssi-portail/axios';

import { Rapporteur } from '@metier/rapporteur.js';
import { régions } from '@metier/referentielRegions.js';

import { AdaptateurEnvironnement } from './adaptateurEnvironnement.js';
import {
  AdaptateurRechercheEntreprise,
  OrganisationDetaillee,
  ResultatRechercheEntreprise,
} from './adaptateurRechercheEntreprise.js';
import { Cache } from './cache.js';

const TRENTE_MINUTES = Temporal.Duration.from({ minutes: 30 });

export class AdaptateurRechercheEntrepriseGouv implements AdaptateurRechercheEntreprise {
  cache: Cache<ResultatRechercheEntreprise[]>;
  private readonly apiUrl: string;

  constructor(
    adaptateurEnvironnement: AdaptateurEnvironnement,
    private readonly rapporteur: Rapporteur
  ) {
    this.cache = new Cache({ ttl: TRENTE_MINUTES });
    this.apiUrl = adaptateurEnvironnement.rechercheEntreprise.apiUrl();
  }
  async rechercheOrganisation(
    terme: string,
    departement: string | null
  ): Promise<ResultatRechercheEntreprise | undefined> {
    const organisations = await this.rechercheOrganisations(terme, departement);
    return organisations.at(0);
  }

  async rechercheOrganisations(terme: string, département: string | null): Promise<ResultatRechercheEntreprise[]> {
    try {
      return await this.cache.get(`${terme}-${département}`, () => {
        return this.#rechercheOrganisations(terme, département);
      });
    } catch {
      return [];
    }
  }

  async rechercheOrganisationDetaillee(siret: string): Promise<OrganisationDetaillee | undefined> {
    const réponse = await axios.get<{ results: RésultatSirene[] }>(this.apiUrl, {
      params: {
        q: siret,
        per_page: 1,
        page: 1,
        limite_matching_etablissements: 1,
        mtm_campaign: 'mes-services-cyber',
      },
    });

    const [entité] = réponse.data.results;
    const établissement = entité?.matching_etablissements?.[0];
    if (!entité || !établissement) return undefined;

    return {
      natureJuridique: entité.nature_juridique ?? null,
      categorieEntreprise: entité.categorie_entreprise ?? null,
      trancheEffectifSalarie: établissement.tranche_effectif_salarie ?? null,
      finances: entité.finances
        ? Object.fromEntries(
            Object.entries(entité.finances).map(([année, { ca, resultat_net: resultatNet }]) => [
              année,
              { ca, resultatNet },
            ])
          )
        : null,
      complements: {
        collectiviteTerritoriale: entité.complements.collectivite_territoriale,
        estAssociation: entité.complements.est_association,
        identifiantAssociation: entité.complements.identifiant_association,
        estAdministration: entité.complements.est_administration,
      },
      sectionActivitePrincipale: entité.section_activite_principale,
      departement: établissement.commune ? extraisCodeINSEE(établissement.commune) : null,
      region: établissement.region ?? null,
    };
  }

  async #rechercheOrganisations(terme: string, département: string | null): Promise<ResultatRechercheEntreprise[]> {
    try {
      const réponse = await axios.get<{ results: RésultatSirene[] }>(this.apiUrl, {
        params: {
          q: terme,
          ...(département && { departement: département }),
          per_page: 25,
          page: 1,
          limite_matching_etablissements: 1,
          est_entrepreneur_individuel: false,
          mtm_campaign: 'mes-services-cyber',
        },
      });

      return réponse.data.results.flatMap((r) => extraisInfosÉtablissement(terme, r) ?? []);
    } catch (e) {
      this.rapporteur.erreur(
        e,
        `Erreur de recherche entreprise${e instanceof AxiosError ? ` (HTTP ${e.response?.status})` : ''}`
      );

      throw e;
    }
  }
}

const extraisCodeINSEE = (commune: string) => {
  const préfixeCodeInseeTerritoiresOutreMer = ['97', '98'];

  return préfixeCodeInseeTerritoiresOutreMer.some((préfixe) => commune.startsWith(préfixe))
    ? commune.slice(0, 3)
    : commune.slice(0, 2);
};

const extraisInfosÉtablissement = (
  terme: string,
  resultat: RésultatSirene
): ResultatRechercheEntreprise | undefined => {
  let nom = resultat.nom_complet;

  let départementRetour: string;
  let siretRetour: string;

  const estUneRechercheParSiret = terme.match('^[0-9 ]+$');

  if (estUneRechercheParSiret) {
    const établissement = resultat.matching_etablissements?.[0];
    if (!établissement || !établissement.commune || !établissement.siret) return undefined;

    nom = établissement.liste_enseignes?.[0] ?? nom;
    départementRetour = extraisCodeINSEE(établissement.commune);
    siretRetour = établissement.siret;
  } else {
    if (!resultat.siege.departement || !resultat.siege.siret) return undefined;
    départementRetour = resultat.siege.departement;
    siretRetour = resultat.siege.siret;
  }

  const codeRégion = régions.find((region) => region.codeINSEE === resultat.siege.region)?.codeIso;

  return {
    nom,
    departement: départementRetour,
    siret: siretRetour,
    codeRegion: codeRégion,
    codeSecteur: resultat.section_activite_principale ?? undefined,
    codeTrancheEffectif: resultat.tranche_effectif_salarie ?? undefined,
    estAssociation: resultat.complements.est_association,
    estCollectivite: Boolean(resultat.complements.collectivite_territoriale),
    codeActivite: extraisCodeNaf2025(resultat),
  };
};

// TOFIX : Supprimer et récupérer directement la valeur "activite_principale" à partir du 1er janvier 2027
// L'API supprime activite_principale_naf25 à compter du 1er janvier 2027 : activite_principale porte alors le code NAF 2025.
// Les codes NAF 2025 se terminent par G, H, J, K, L ou Y (source : https://www.insee.fr/fr/information/9002028), ceux de la NAF rév. 2 par une lettre de A à F ou par Z.
const extraisCodeNaf2025 = (resultat: RésultatSirene): string | undefined => {
  if (resultat.activite_principale_naf25) return resultat.activite_principale_naf25;
  const code = resultat.activite_principale;
  return code && /[GHJKLY]$/.test(code) ? code : undefined;
};

// https://recherche-entreprises.api.gouv.fr/docs/
type RésultatSirene = {
  nom_complet: string;
  siege: {
    departement?: string | null;
    siret?: string | null;
    region?: string | null;
  };
  matching_etablissements?: {
    liste_enseignes?: string[] | null;
    commune?: string | null;
    siret?: string | null;
    region?: string | null;
    tranche_effectif_salarie?: string | null;
  }[];
  section_activite_principale: string | null; // contrairement à ce que dit la documentation, null est possible
  tranche_effectif_salarie: string | null; // contrairement à ce que dit la documentation, null est possible
  complements: {
    collectivite_territoriale: {
      code: string;
      code_insee: string;
      niveau: string;
    } | null;
    est_association: boolean;
    identifiant_association?: string | null;
    est_administration?: boolean | null;
  };
  activite_principale?: string | null;
  // champ temporaire, supprimé à compter du 1er janvier 2027 (source : https://www.data.gouv.fr/dataservices/api-recherche-dentreprises)
  activite_principale_naf25?: string | null;
  nature_juridique?: string | null;
  categorie_entreprise?: 'PME' | 'ETI' | 'GE' | null;
  finances?: Record<string, { ca: number | null; resultat_net: number | null }> | null;
};
