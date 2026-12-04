import {
  Comptage,
  CumulMensuel,
  FiltresObservatoire,
  SeuilCompletion,
  TotalParDepartement,
  TotalParNiveauMaturite,
} from '@metier/observatoire.js';

export interface AdaptateurObservatoireMSC {
  totalTestsMaturite(filtres: FiltresObservatoire): Promise<Comptage>;
  testsMaturiteParNiveau(filtres: FiltresObservatoire): Promise<TotalParNiveauMaturite[]>;
  totalTestsSensibilisation(filtres: FiltresObservatoire): Promise<Comptage>;
  cumulMensuelTestsSensibilisation(filtres: FiltresObservatoire): Promise<CumulMensuel[]>;
  totalParcoursRejoints(): Promise<number>;
  totalCyberdepartsValides(filtres: FiltresObservatoire): Promise<Comptage>;
  cumulMensuelCyberdepartsValides(filtres: FiltresObservatoire): Promise<CumulMensuel[]>;
  cyberdepartsValidesParDepartement(filtres: FiltresObservatoire): Promise<TotalParDepartement[]>;
  totalCompletions(seuil: SeuilCompletion, filtres: FiltresObservatoire): Promise<Comptage>;
  cumulMensuelCompletions(seuil: SeuilCompletion, filtres: FiltresObservatoire): Promise<CumulMensuel[]>;
  completionsParDepartement(seuil: SeuilCompletion, filtres: FiltresObservatoire): Promise<TotalParDepartement[]>;
  dateDerniereExecution(): Promise<Date | null>;
}
