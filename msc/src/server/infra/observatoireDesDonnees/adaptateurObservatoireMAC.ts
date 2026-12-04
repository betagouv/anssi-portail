export type NombreDeDiagnostics = { total: number; date: Date };

export interface AdaptateurObservatoireMAC {
  dernierNombreDeDiagnostics(): Promise<NombreDeDiagnostics | null>;
}
