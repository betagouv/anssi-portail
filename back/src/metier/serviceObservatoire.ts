import { AdaptateurObservatoireMAC } from '@infra/observatoireDesDonnees/adaptateurObservatoireMAC.js';
import { AdaptateurObservatoireMenaceCyber } from '@infra/observatoireDesDonnees/adaptateurObservatoireMenaceCyberMemoire.js';
import { AdaptateurObservatoireMSC } from '@infra/observatoireDesDonnees/adaptateurObservatoireMSC.js';
import { AdaptateurObservatoireMSS } from '@infra/observatoireDesDonnees/adaptateurObservatoireMSS.js';

import {
  Comptage,
  DonneesObservatoireOrganisations,
  DonneesObservatoireProjets,
  estFiltre,
  FiltresObservatoire,
  RepartitionParDepartement,
  SEUILS_COMPLETION,
  TotalParDepartement,
} from './observatoire.js';
import { departements } from './referentielDepartements.js';

const source = 'MonServiceSécurisé';
const sourceMSC = 'MesServicesCyber';

const SEUIL_SECRET_STATISTIQUE = 10;

const secretStatistique = { secretStatistique: true } as const;

const AUCUNE_ORGANISATION: Comptage = { total: 0, organisations: 0 };

const surTousLesDepartements = (
  totaux: TotalParDepartement[],
  estSecret: (comptage: Comptage) => boolean
): RepartitionParDepartement => {
  const comptageParCode = new Map(totaux.map((comptage) => [comptage.departement, comptage]));
  return departements.map(({ code, nom }) => {
    const comptage = comptageParCode.get(code) ?? AUCUNE_ORGANISATION;
    return estSecret(comptage) ? { code, nom, ...secretStatistique } : { code, nom, total: comptage.total };
  });
};

const dateLaPlusAncienne = (a: Date, b: Date) => (a < b ? a : b);

export class ServiceObservatoire {
  private adaptateurObservatoireMSS: AdaptateurObservatoireMSS;
  private adaptateurObservatoireMSC: AdaptateurObservatoireMSC;
  private adaptateurObservatoireMAC: AdaptateurObservatoireMAC;
  private adaptateurObservatoireMenaceCyber: AdaptateurObservatoireMenaceCyber;

  constructor({
    adaptateurObservatoireMSS,
    adaptateurObservatoireMSC,
    adaptateurObservatoireMAC,
    adaptateurObservatoireMenaceCyber,
  }: {
    adaptateurObservatoireMSS: AdaptateurObservatoireMSS;
    adaptateurObservatoireMSC: AdaptateurObservatoireMSC;
    adaptateurObservatoireMAC: AdaptateurObservatoireMAC;
    adaptateurObservatoireMenaceCyber: AdaptateurObservatoireMenaceCyber;
  }) {
    this.adaptateurObservatoireMSS = adaptateurObservatoireMSS;
    this.adaptateurObservatoireMSC = adaptateurObservatoireMSC;
    this.adaptateurObservatoireMAC = adaptateurObservatoireMAC;
    this.adaptateurObservatoireMenaceCyber = adaptateurObservatoireMenaceCyber;
  }

  async donneesProjets(): Promise<DonneesObservatoireProjets> {
    const [total, cumulMensuel, parNiveauSecurite, mesuresFaitesParMois, cumulMensuelHomologations, date] =
      await Promise.all([
        this.adaptateurObservatoireMSS.totalServices(),
        this.adaptateurObservatoireMSS.cumulMensuelServices(),
        this.adaptateurObservatoireMSS.servicesParNiveauSecurite(),
        this.adaptateurObservatoireMSS.mesuresFaitesParMois(),
        this.adaptateurObservatoireMSS.cumulMensuelHomologations(),
        this.adaptateurObservatoireMSS.dateDerniereExecution(),
      ]);

    return {
      services: { date: date!, source, total, cumulMensuel, parNiveauSecurite },
      mesuresFaites: { date: date!, source, parMois: mesuresFaitesParMois },
      homologations: { date: date!, source, cumulMensuel: cumulMensuelHomologations },
    };
  }

  async donneesOrganisations(filtres: FiltresObservatoire): Promise<DonneesObservatoireOrganisations> {
    const estSecret = this.estSecret(filtres);
    const [
      testsMaturite,
      parNiveau,
      testsSensibilisation,
      cumulMensuelTestsSensibilisation,
      totalParcoursRejoints,
      cyberdepartsValides,
      cumulMensuelCyberdepartsValides,
      cyberdepartsValidesParDepartement,
      completionsParSeuil,
      date,
      diagnostics,
    ] = await Promise.all([
      this.adaptateurObservatoireMSC.totalTestsMaturite(filtres),
      this.adaptateurObservatoireMSC.testsMaturiteParNiveau(filtres),
      this.adaptateurObservatoireMSC.totalTestsSensibilisation(filtres),
      this.adaptateurObservatoireMSC.cumulMensuelTestsSensibilisation(filtres),
      this.adaptateurObservatoireMSC.totalParcoursRejoints(),
      this.adaptateurObservatoireMSC.totalCyberdepartsValides(filtres),
      this.adaptateurObservatoireMSC.cumulMensuelCyberdepartsValides(filtres),
      this.adaptateurObservatoireMSC.cyberdepartsValidesParDepartement(filtres),
      this.completionsParSeuil(filtres),
      this.adaptateurObservatoireMSC.dateDerniereExecution(),
      this.adaptateurObservatoireMAC.dernierNombreDeDiagnostics(),
    ]);

    return {
      testsMaturite: {
        date,
        source: sourceMSC,
        ...(estSecret(testsMaturite) ? secretStatistique : { total: testsMaturite.total, parNiveau }),
      },
      testsSensibilisation: {
        date,
        source: sourceMSC,
        ...(estSecret(testsSensibilisation)
          ? secretStatistique
          : { total: testsSensibilisation.total, cumulMensuel: cumulMensuelTestsSensibilisation }),
      },
      demarchesInitiees: {
        date: date && diagnostics ? dateLaPlusAncienne(date, diagnostics.date) : date,
        source: sourceMSC,
        total: totalParcoursRejoints + (diagnostics?.total ?? 0),
      },
      diagnosticsCyberdepart: {
        date: diagnostics?.date ?? null,
        source: sourceMSC,
        total: diagnostics?.total ?? 0,
      },
      cyberdepartsValides: {
        date,
        source: sourceMSC,
        ...(estSecret(cyberdepartsValides)
          ? secretStatistique
          : {
              total: cyberdepartsValides.total,
              cumulMensuel: cumulMensuelCyberdepartsValides,
              parDepartement: surTousLesDepartements(cyberdepartsValidesParDepartement, estSecret),
            }),
      },
      completions: { date, source: sourceMSC, parSeuil: completionsParSeuil },
    };
  }

  private completionsParSeuil(filtres: FiltresObservatoire) {
    return Promise.all(
      SEUILS_COMPLETION.map(async (seuil) => {
        const [comptage, cumulMensuel, parDepartement] = await Promise.all([
          this.adaptateurObservatoireMSC.totalCompletions(seuil, filtres),
          this.adaptateurObservatoireMSC.cumulMensuelCompletions(seuil, filtres),
          this.adaptateurObservatoireMSC.completionsParDepartement(seuil, filtres),
        ]);
        const estSecret = this.estSecret(filtres);
        if (estSecret(comptage)) return { seuil, ...secretStatistique };
        return {
          seuil,
          total: comptage.total,
          cumulMensuel,
          parDepartement: surTousLesDepartements(parDepartement, estSecret),
        };
      })
    );
  }

  private estSecret(filtres: FiltresObservatoire) {
    return ({ organisations }: Comptage) => estFiltre(filtres) && organisations < SEUIL_SECRET_STATISTIQUE;
  }

  donneesMenaceCyber() {
    return this.adaptateurObservatoireMenaceCyber.donnees();
  }
}
