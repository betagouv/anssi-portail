import { AdaptateurObservatoireMenaceCyber } from '@infra/observatoireDesDonnees/adaptateurObservatoireMenaceCyberMemoire.js';
import { AdaptateurObservatoireMSC } from '@infra/observatoireDesDonnees/adaptateurObservatoireMSC.js';
import { AdaptateurObservatoireMSS } from '@infra/observatoireDesDonnees/adaptateurObservatoireMSS.js';

import {
  DonneesObservatoireOrganisations,
  DonneesObservatoireProjets,
  FiltresObservatoire,
  RepartitionParDepartement,
  SEUILS_COMPLETION,
  TotalParDepartement,
} from './observatoire.js';
import { departements } from './referentielDepartements.js';
import { DATE_MAJ_NOMBRES_DE_DIAGNOSTIC_CYBER, NOMBRES_DE_DIAGNOSTIC_CYBER } from './statistiques.js';

const source = 'MonServiceSécurisé';
const sourceMSC = 'MesServicesCyber';

const surTousLesDepartements = (totaux: TotalParDepartement[]): RepartitionParDepartement => {
  const totalParCode = new Map(totaux.map(({ departement, total }) => [departement, total]));
  return departements.map(({ code, nom }) => ({ code, nom, total: totalParCode.get(code) ?? 0 }));
};

const dateLaPlusAncienne = (a: Date, b: Date) => (a < b ? a : b);

export class ServiceObservatoire {
  private adaptateurObservatoireMSS: AdaptateurObservatoireMSS;
  private adaptateurObservatoireMSC: AdaptateurObservatoireMSC;
  private adaptateurObservatoireMenaceCyber: AdaptateurObservatoireMenaceCyber;

  constructor({
    adaptateurObservatoireMSS,
    adaptateurObservatoireMSC,
    adaptateurObservatoireMenaceCyber,
  }: {
    adaptateurObservatoireMSS: AdaptateurObservatoireMSS;
    adaptateurObservatoireMSC: AdaptateurObservatoireMSC;
    adaptateurObservatoireMenaceCyber: AdaptateurObservatoireMenaceCyber;
  }) {
    this.adaptateurObservatoireMSS = adaptateurObservatoireMSS;
    this.adaptateurObservatoireMSC = adaptateurObservatoireMSC;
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
    const [
      total,
      parNiveau,
      totalTestsSensibilisation,
      cumulMensuelTestsSensibilisation,
      totalParcoursRejoints,
      totalCyberdepartsValides,
      cumulMensuelCyberdepartsValides,
      cyberdepartsValidesParDepartement,
      completionsParSeuil,
      date,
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
    ]);

    return {
      testsMaturite: { date, source: sourceMSC, total, parNiveau },
      testsSensibilisation: {
        date,
        source: sourceMSC,
        total: totalTestsSensibilisation,
        cumulMensuel: cumulMensuelTestsSensibilisation,
      },
      demarchesInitiees: {
        date: date && dateLaPlusAncienne(date, DATE_MAJ_NOMBRES_DE_DIAGNOSTIC_CYBER),
        source: sourceMSC,
        total: totalParcoursRejoints + NOMBRES_DE_DIAGNOSTIC_CYBER,
      },
      diagnosticsCyberdepart: {
        date: DATE_MAJ_NOMBRES_DE_DIAGNOSTIC_CYBER,
        source: sourceMSC,
        total: NOMBRES_DE_DIAGNOSTIC_CYBER,
      },
      cyberdepartsValides: {
        date,
        source: sourceMSC,
        total: totalCyberdepartsValides,
        cumulMensuel: cumulMensuelCyberdepartsValides,
        parDepartement: surTousLesDepartements(cyberdepartsValidesParDepartement),
      },
      completions: { date, source: sourceMSC, parSeuil: completionsParSeuil },
    };
  }

  private completionsParSeuil(filtres: FiltresObservatoire) {
    return Promise.all(
      SEUILS_COMPLETION.map(async (seuil) => {
        const [total, cumulMensuel, parDepartement] = await Promise.all([
          this.adaptateurObservatoireMSC.totalCompletions(seuil, filtres),
          this.adaptateurObservatoireMSC.cumulMensuelCompletions(seuil, filtres),
          this.adaptateurObservatoireMSC.completionsParDepartement(seuil, filtres),
        ]);
        return { seuil, total, cumulMensuel, parDepartement: surTousLesDepartements(parDepartement) };
      })
    );
  }

  donneesMenaceCyber() {
    return this.adaptateurObservatoireMenaceCyber.donnees();
  }
}
