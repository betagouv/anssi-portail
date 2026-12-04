import { Knex } from 'knex';

import { AdaptateurObservatoireMAC, NombreDeDiagnostics } from './adaptateurObservatoireMAC.js';

export class AdaptateurObservatoireMACPostgres implements AdaptateurObservatoireMAC {
  constructor(private readonly knex: Knex) {}

  async dernierNombreDeDiagnostics(): Promise<NombreDeDiagnostics | null> {
    const derniere: { total: number; date: string } | undefined = await this.knex('mac.diagnostics')
      .select('nombre_de_diags as total', this.knex.raw("to_char(date_donnee, 'YYYY-MM-DD') as date"))
      .orderBy('date_donnee', 'desc')
      .first();
    if (!derniere) return null;
    return { total: derniere.total, date: new Date(derniere.date) };
  }
}
