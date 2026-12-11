import { Knex } from 'knex';

import { CumulMensuel, TotalMensuel, TotalParNiveauSecurite } from '@metier/observatoire.js';

import { AdaptateurObservatoireMSS } from './adaptateurObservatoireMSS.js';
import { cumulMensuel, total } from './requetesObservatoire.js';

export class AdaptateurObservatoireMSSPostgres implements AdaptateurObservatoireMSS {
  constructor(private readonly knex: Knex) {}

  async totalServices(): Promise<number> {
    return total(this.servicesNonSupprimés());
  }

  async cumulMensuelServices(): Promise<CumulMensuel[]> {
    return cumulMensuel(this.knex, this.servicesNonSupprimés(), 'date_creation');
  }

  async mesuresFaitesParMois(): Promise<TotalMensuel[]> {
    const sql = `
      WITH services AS (:services)
      SELECT to_char(date - interval '1 month', 'YYYY-MM') AS mois,
             SUM(total_faites)::int AS total
      FROM mss.mesures_faites
      WHERE id_hash_service IN (SELECT id_hash FROM services)
      GROUP BY date
      ORDER BY date
    `;
    return this.requête<TotalMensuel>(sql);
  }

  async servicesParNiveauSecurite(): Promise<TotalParNiveauSecurite[]> {
    const sql = `
      WITH services AS (:services)
      SELECT niveau_securite AS "niveauSecurite",
             COUNT(*)::int AS total
      FROM services
      WHERE niveau_securite IS NOT NULL
      GROUP BY niveau_securite
      ORDER BY CASE niveau_securite
                 WHEN 'Élémentaires' THEN 1
                 WHEN 'Modérés' THEN 2
                 WHEN 'Importants' THEN 3
               END
    `;
    return this.requête<TotalParNiveauSecurite>(sql, this.servicesNonSupprimés());
  }

  async cumulMensuelHomologations(): Promise<CumulMensuel[]> {
    const sql = `
      WITH services AS (:services)
      SELECT to_char(date - interval '1 month', 'YYYY-MM') AS mois,
             SUM(total_realisees)::int AS cumul
      FROM mss.homologations_realisees
      WHERE id_hash_service IN (SELECT id_hash FROM services)
      GROUP BY date
      ORDER BY date
    `;
    return this.requête<CumulMensuel>(sql);
  }

  async dateDerniereExecution(): Promise<Date | null> {
    const sql = `
      SELECT MAX(date_execution) AS "date"
      FROM mss.executions
    `;
    const [{ date }] = await this.requête<{ date: Date | null }>(sql);
    return date;
  }

  private services() {
    return this.knex('mss.services_crees');
  }

  private servicesNonSupprimés() {
    return this.services().where({ supprime: false });
  }

  private async requête<T>(sql: string, services = this.services()): Promise<T[]> {
    const { rows } = await this.knex.raw<{ rows: T[] }>(sql, { services });
    return rows;
  }
}
