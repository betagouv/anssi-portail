import axios from '@anssi-portail/axios';

export type PointMensuel = { mois: string; valeur: number };

export type TypeOrganisation = 'TPE' | 'PME' | 'ETI' | 'GE' | 'collectivite' | 'etat' | 'association';

export type FiltresObservatoire = {
  region?: string;
  departement?: string;
  secteurActivite?: string;
  typesOrganisation: TypeOrganisation[];
};

type SecretStatistique = { secretStatistique: true };

type Masquable<T> = T | SecretStatistique;

export const estSecretStatistique = <T extends object>(donnée: Masquable<T>): donnée is SecretStatistique =>
  'secretStatistique' in donnée;

type DonneesObservatoire<T> = T & {
  date: Date | null;
  source: string;
};

type ChiffreCléMenaceCyber = DonneesObservatoire<{ total: string }>;

type IndicateurMenaceCyber =
  'evenementsSecurite' | 'incidents' | 'rançongiciels' | 'fraudesVirement' | 'cyberharcèlements' | 'volsDonnées';

type TotalParNiveauMaturité = { niveau: string; total: number };

export type TotalDépartement = { code: string; nom: string } & Masquable<{ total: number }>;

export type SeuilComplétion = 50 | 80 | 100;

export type DonnéesObservatoire = {
  menaceCyber: Record<IndicateurMenaceCyber, ChiffreCléMenaceCyber>;
  organisations: {
    testsMaturité: DonneesObservatoire<Masquable<{ total: number; parNiveau: TotalParNiveauMaturité[] }>>;
    testsSensibilisation: DonneesObservatoire<Masquable<{ total: number; cumulMensuel: PointMensuel[] }>>;
    démarchesInitiées: DonneesObservatoire<{ total: number }>;
    diagnosticsCyberdépart: DonneesObservatoire<{ total: number }>;
    cyberdépartsValidés: DonneesObservatoire<
      Masquable<{
        total: number;
        cumulMensuel: PointMensuel[];
        parDépartement: TotalDépartement[];
      }>
    >;
    complétions: DonneesObservatoire<{
      parSeuil: ({ seuil: SeuilComplétion } & Masquable<{
        total: number;
        cumulMensuel: PointMensuel[];
        parDépartement: TotalDépartement[];
      }>)[];
    }>;
  };
  projets: {
    services: DonneesObservatoire<{
      total: number;
      cumulMensuel: PointMensuel[];
      parNiveauSecurite: { niveauSecurite: string; total: number }[];
    }>;
    mesuresFaites: DonneesObservatoire<{ parMois: PointMensuel[] }>;
    homologations: DonneesObservatoire<{ cumulMensuel: PointMensuel[] }>;
  };
};

type DonneesAPIObservatoire<T> = T & {
  date: Date | string | null;
  source: string;
};

type CumulMensuelAPI = { mois: string; cumul: number };

export type APIObservatoire = {
  menaceCyber: Record<IndicateurMenaceCyber, DonneesAPIObservatoire<{ total: string }>>;
  organisations: {
    testsMaturite: DonneesAPIObservatoire<Masquable<{ total: number; parNiveau: TotalParNiveauMaturité[] }>>;
    testsSensibilisation: DonneesAPIObservatoire<Masquable<{ total: number; cumulMensuel: CumulMensuelAPI[] }>>;
    demarchesInitiees: DonneesAPIObservatoire<{ total: number }>;
    diagnosticsCyberdepart: DonneesAPIObservatoire<{ total: number }>;
    cyberdepartsValides: DonneesAPIObservatoire<
      Masquable<{
        total: number;
        cumulMensuel: CumulMensuelAPI[];
        parDepartement: TotalDépartement[];
      }>
    >;
    completions: DonneesAPIObservatoire<{
      parSeuil: ({ seuil: SeuilComplétion } & Masquable<{
        total: number;
        cumulMensuel: CumulMensuelAPI[];
        parDepartement: TotalDépartement[];
      }>)[];
    }>;
  };
  projets: {
    services: DonneesAPIObservatoire<{
      total: number;
      cumulMensuel: CumulMensuelAPI[];
      parNiveauSecurite: { niveauSecurite: string; total: number }[];
    }>;
    mesuresFaites: DonneesAPIObservatoire<{ parMois: { mois: string; total: number }[] }>;
    homologations: DonneesAPIObservatoire<{ cumulMensuel: CumulMensuelAPI[] }>;
  };
};

const enDate = (date: Date | string | null) => (typeof date === 'string' ? new Date(date) : date);

const enPoints = (cumulMensuel: CumulMensuelAPI[]): PointMensuel[] =>
  cumulMensuel.map(({ mois, cumul }) => ({ mois, valeur: cumul }));

const enParamètres = ({ region, departement, secteurActivite, typesOrganisation }: FiltresObservatoire) => ({
  region,
  departement,
  secteurActivite,
  typesOrganisation: typesOrganisation.length > 0 ? typesOrganisation.join(',') : undefined,
});

export const récupèreDonnéesObservatoire = async (filtres: FiltresObservatoire): Promise<DonnéesObservatoire> => {
  const { data } = await axios.get<APIObservatoire>('/api/observatoire', { params: enParamètres(filtres) });
  return présenteDonnéesObservatoire(data);
};

export const présenteDonnéesObservatoire = (data: APIObservatoire): DonnéesObservatoire => {
  const { testsMaturite, testsSensibilisation, cyberdepartsValides, completions } = data.organisations;
  const chiffreClé = (chiffre: APIObservatoire['menaceCyber'][IndicateurMenaceCyber]): ChiffreCléMenaceCyber => ({
    ...chiffre,
    date: enDate(chiffre.date),
  });

  return {
    menaceCyber: {
      evenementsSecurite: chiffreClé(data.menaceCyber.evenementsSecurite),
      incidents: chiffreClé(data.menaceCyber.incidents),
      rançongiciels: chiffreClé(data.menaceCyber.rançongiciels),
      fraudesVirement: chiffreClé(data.menaceCyber.fraudesVirement),
      cyberharcèlements: chiffreClé(data.menaceCyber.cyberharcèlements),
      volsDonnées: chiffreClé(data.menaceCyber.volsDonnées),
    },
    organisations: {
      testsMaturité: { ...testsMaturite, date: enDate(testsMaturite.date) },
      testsSensibilisation: estSecretStatistique(testsSensibilisation)
        ? { ...testsSensibilisation, date: enDate(testsSensibilisation.date) }
        : {
            ...testsSensibilisation,
            date: enDate(testsSensibilisation.date),
            cumulMensuel: enPoints(testsSensibilisation.cumulMensuel),
          },
      démarchesInitiées: {
        ...data.organisations.demarchesInitiees,
        date: enDate(data.organisations.demarchesInitiees.date),
      },
      diagnosticsCyberdépart: {
        ...data.organisations.diagnosticsCyberdepart,
        date: enDate(data.organisations.diagnosticsCyberdepart.date),
      },
      cyberdépartsValidés: estSecretStatistique(cyberdepartsValides)
        ? { ...cyberdepartsValides, date: enDate(cyberdepartsValides.date) }
        : {
            date: enDate(cyberdepartsValides.date),
            source: cyberdepartsValides.source,
            total: cyberdepartsValides.total,
            cumulMensuel: enPoints(cyberdepartsValides.cumulMensuel),
            parDépartement: cyberdepartsValides.parDepartement,
          },
      complétions: {
        ...completions,
        date: enDate(completions.date),
        parSeuil: completions.parSeuil.map((parSeuil) =>
          estSecretStatistique(parSeuil)
            ? parSeuil
            : {
                seuil: parSeuil.seuil,
                total: parSeuil.total,
                cumulMensuel: enPoints(parSeuil.cumulMensuel),
                parDépartement: parSeuil.parDepartement,
              }
        ),
      },
    },
    projets: {
      services: {
        ...data.projets.services,
        date: enDate(data.projets.services.date),
        cumulMensuel: enPoints(data.projets.services.cumulMensuel),
      },
      mesuresFaites: {
        ...data.projets.mesuresFaites,
        date: enDate(data.projets.mesuresFaites.date),
        parMois: data.projets.mesuresFaites.parMois.map(({ mois, total }) => ({ mois, valeur: total })),
      },
      homologations: {
        ...data.projets.homologations,
        date: enDate(data.projets.homologations.date),
        cumulMensuel: enPoints(data.projets.homologations.cumulMensuel),
      },
    },
  };
};
