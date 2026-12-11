import { AdaptateurObservatoireMAC, NombreDeDiagnostics } from './adaptateurObservatoireMAC.js';

export class AdaptateurObservatoireMACMemoire implements AdaptateurObservatoireMAC {
  dernierNombreDeDiagnostics = async (): Promise<NombreDeDiagnostics | null> => ({
    total: 7280,
    date: new Date('2026-11-09'),
  });
}
