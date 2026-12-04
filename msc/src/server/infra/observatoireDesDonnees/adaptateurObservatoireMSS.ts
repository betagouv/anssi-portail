import { CumulMensuel, TotalMensuel, TotalParNiveauSecurite } from '@metier/observatoire.js';

export interface AdaptateurObservatoireMSS {
  totalServices(): Promise<number>;
  cumulMensuelServices(): Promise<CumulMensuel[]>;
  mesuresFaitesParMois(): Promise<TotalMensuel[]>;
  servicesParNiveauSecurite(): Promise<TotalParNiveauSecurite[]>;
  cumulMensuelHomologations(): Promise<CumulMensuel[]>;
  dateDerniereExecution(): Promise<Date | null>;
}
