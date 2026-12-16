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

type ColonneProfil = 'region' | 'secteur_activite' | 'taille_organisation';

const COLONNES_DECLAREES_DES_TESTS: Record<ColonneProfil, string> = {
  region: 'region_declaree',
  secteur_activite: 'secteur_activite_declare',
  taille_organisation: 'taille_organisation_declaree',
};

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
    return this.comptage(this.testsRealises(filtres));
  }

  async cumulMensuelTestsSensibilisation(filtres: FiltresObservatoire): Promise<CumulMensuel[]> {
    return cumulMensuel(this.knex, this.testsRealises(filtres), 'date_realisation');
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

  private testsRealises(filtres: FiltresObservatoire) {
    return this.filtre(this.knex('msc.tests_realises'), filtres, COLONNES_DECLAREES_DES_TESTS);
  }

  private testsMaturite(filtres: FiltresObservatoire) {
    return this.testsRealises(filtres).where({ type_test: 'maturité cyber' });
  }

  private cyberdepartsValides(filtres: FiltresObservatoire) {
    return this.filtre(this.knex('msc.badges_cyberdepart'), filtres);
  }

  private completions(seuil: SeuilCompletion, filtres: FiltresObservatoire) {
    return this.filtre(this.knex('msc.completions_parcours').where({ seuil }), filtres);
  }

  private filtre(
    requeteKnex: Knex.QueryBuilder,
    filtres: FiltresObservatoire,
    colonnesDeclarees: Partial<Record<ColonneProfil, string>> = {}
  ): Knex.QueryBuilder {
    if (!estFiltre(filtres)) return requeteKnex;

    const { region, departement, secteurActivite, typesOrganisation = [] } = filtres;

    const colonne = (nomColonne: ColonneProfil): [string, string[]] => {
      const declaree = colonnesDeclarees[nomColonne];
      return declaree
        ? ['coalesce(??, ??)', [`utilisateur.${nomColonne}`, declaree]]
        : ['??', [`utilisateur.${nomColonne}`]];
    };
    const égal = (nom: ColonneProfil, valeur: string) => {
      const [sql, identifiants] = colonne(nom);
      return [`${sql} = ?`, [...identifiants, valeur]] as const;
    };
    const parmi = (nom: ColonneProfil, valeurs: string[]) => {
      const [sql, identifiants] = colonne(nom);
      return [`${sql} in (${valeurs.map(() => '?').join(', ')})`, [...identifiants, ...valeurs]] as const;
    };
    const tailles = typesOrganisation.filter(estTailleOrganisation);
    const categories = typesOrganisation.filter((type) => !estTailleOrganisation(type));

    requeteKnex.leftJoin('msc.utilisateurs as utilisateur', 'utilisateur.id_hash', 'id_hash_utilisateur');
    if (region) requeteKnex.whereRaw(...égal('region', regionParCode(region).codeINSEE.padStart(2, '0')));
    if (departement) requeteKnex.where('utilisateur.departement', departement);
    if (secteurActivite) requeteKnex.whereRaw(...égal('secteur_activite', secteurActivite));
    if (typesOrganisation.length > 0)
      requeteKnex.where((requete) => {
        if (tailles.length > 0) requete.orWhereRaw(...parmi('taille_organisation', tailles));
        if (categories.length > 0) requete.orWhereIn('utilisateur.type_organisation', categories);
      });

    return requeteKnex;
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
      .select('msc.utilisateurs.departement')
      .count('* as total')
      .countDistinct('id_hash_utilisateur as organisations')
      .whereNotNull('msc.utilisateurs.departement')
      .groupBy('msc.utilisateurs.departement')
      .orderBy('msc.utilisateurs.departement');
    return totaux.map(({ departement, total, organisations }) => ({
      departement,
      total: Number(total),
      organisations: Number(organisations),
    }));
  }
}
