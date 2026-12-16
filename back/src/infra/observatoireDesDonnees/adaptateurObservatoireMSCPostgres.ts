import { Knex } from 'knex';

import {
  libellésNiveauMaturité,
  tousLesIdNiveauMaturite,
} from '@metier/mini-tests/maturite-cyber/resultatTestMaturite.js';
import {
  Comptage,
  CumulMensuel,
  estFiltre,
  estTailleOrganisation,
  FiltresObservatoire,
  SeuilCompletion,
  TotalParDepartement,
  TotalParNiveauMaturite,
} from '@metier/observatoire.js';
import { regionParCode } from '@metier/referentielRegions.js';

import { AdaptateurObservatoireMSC } from './adaptateurObservatoireMSC.js';
import { cumulMensuel, total } from './requetesObservatoire.js';

export class AdaptateurObservatoireMSCPostgres implements AdaptateurObservatoireMSC {
  constructor(private readonly knex: Knex) {}

  async totalTestsMaturite(filtres: FiltresObservatoire): Promise<Comptage> {
    return this.comptage(this.testsMaturite(filtres));
  }

  async testsMaturiteParNiveau(filtres: FiltresObservatoire): Promise<TotalParNiveauMaturite[]> {
    const lignes = await this.testsMaturite(filtres)
      .select('niveau')
      .count<{ niveau: string; total: string }[]>('* as total')
      .whereNotNull('niveau')
      .groupBy('niveau')
      .orderByRaw('array_position(?::text[], niveau)', [
        tousLesIdNiveauMaturite.map((id) => libellésNiveauMaturité[id]),
      ]);
    return lignes.map(({ niveau, total }) => ({ niveau, total: Number(total) }));
  }

  async totalTestsSensibilisation(filtres: FiltresObservatoire): Promise<Comptage> {
    return this.comptage(this.filtre(this.knex('msc.tests_realises'), filtres));
  }

  async cumulMensuelTestsSensibilisation(filtres: FiltresObservatoire): Promise<CumulMensuel[]> {
    return cumulMensuel(this.knex, this.filtre(this.knex('msc.tests_realises'), filtres), 'date_realisation');
  }

  async totalParcoursRejoints(): Promise<number> {
    return total(this.knex('msc.parcours_rejoints'));
  }

  async totalCyberdepartsValides(filtres: FiltresObservatoire): Promise<Comptage> {
    return this.comptage(this.cyberdepartsValides(filtres));
  }

  async cumulMensuelCyberdepartsValides(filtres: FiltresObservatoire): Promise<CumulMensuel[]> {
    return cumulMensuel(this.knex, this.cyberdepartsValides(filtres), 'date');
  }

  async cyberdepartsValidesParDepartement(filtres: FiltresObservatoire): Promise<TotalParDepartement[]> {
    return this.parDepartement(this.cyberdepartsValides(filtres));
  }

  async totalCompletions(seuil: SeuilCompletion, filtres: FiltresObservatoire): Promise<Comptage> {
    return this.comptage(this.completions(seuil, filtres));
  }

  async cumulMensuelCompletions(seuil: SeuilCompletion, filtres: FiltresObservatoire): Promise<CumulMensuel[]> {
    return cumulMensuel(this.knex, this.completions(seuil, filtres), 'date');
  }

  async completionsParDepartement(
    seuil: SeuilCompletion,
    filtres: FiltresObservatoire
  ): Promise<TotalParDepartement[]> {
    return this.parDepartement(this.completions(seuil, filtres));
  }

  async dateDerniereExecution(): Promise<Date | null> {
    const resultat = await this.knex('msc.executions').max<{ date: Date | null }>('date_execution as date').first();
    return resultat?.date ?? null;
  }

  private testsMaturite(filtres: FiltresObservatoire) {
    return this.filtre(this.knex('msc.tests_realises').where({ type_test: 'maturité cyber' }), filtres);
  }

  private cyberdepartsValides(filtres: FiltresObservatoire) {
    return this.filtre(this.knex('msc.badges_cyberdepart'), filtres);
  }

  private completions(seuil: SeuilCompletion, filtres: FiltresObservatoire) {
    return this.filtre(this.knex('msc.completions_parcours').where({ seuil }), filtres);
  }

  private filtre(requeteKnex: Knex.QueryBuilder, filtres: FiltresObservatoire): Knex.QueryBuilder {
    if (!estFiltre(filtres)) return requeteKnex;

    const { region, departement, secteurActivite, typesOrganisation = [] } = filtres;

    const tailles = typesOrganisation.filter(estTailleOrganisation);
    const categories = typesOrganisation.filter((type) => !estTailleOrganisation(type));
    const utilisateurs = this.knex('msc.utilisateurs').select('id_hash');
    if (region) utilisateurs.where({ region: regionParCode(region).codeINSEE.padStart(2, '0') });
    if (departement) utilisateurs.where({ departement });
    if (secteurActivite) utilisateurs.where({ secteur_activite: secteurActivite });
    if (typesOrganisation.length > 0)
      utilisateurs.where((requete) => {
        if (tailles.length > 0) requete.orWhereIn('taille_organisation', tailles);
        if (categories.length > 0) requete.orWhereIn('type_organisation', categories);
      });

    return requeteKnex.whereIn('id_hash_utilisateur', utilisateurs);
  }

  private async comptage(lignes: Knex.QueryBuilder): Promise<Comptage> {
    const [{ total, organisations }]: { total: string; organisations: string }[] = await lignes
      .count('* as total')
      .countDistinct('id_hash_utilisateur as organisations');
    return { total: Number(total), organisations: Number(organisations) };
  }

  private async parDepartement(lignes: Knex.QueryBuilder): Promise<TotalParDepartement[]> {
    const totaux: { departement: string; total: string; organisations: string }[] = await lignes
      .join('msc.utilisateurs', 'msc.utilisateurs.id_hash', 'id_hash_utilisateur')
      .select('departement')
      .count('* as total')
      .countDistinct('id_hash_utilisateur as organisations')
      .whereNotNull('departement')
      .groupBy('departement')
      .orderBy('departement');
    return totaux.map(({ departement, total, organisations }) => ({
      departement,
      total: Number(total),
      organisations: Number(organisations),
    }));
  }
}
