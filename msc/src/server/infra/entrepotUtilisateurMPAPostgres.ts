import Knex from 'knex';
import pThrottle from 'p-throttle';

import { EntrepotMesure } from '@metier/entrepotMesure.js';
import { EntrepotUtilisateur, UtilisateurDéjàExistant } from '@metier/entrepotUtilisateur.js';
import { Parcours } from '@metier/parcours.js';
import { Rapporteur } from '@metier/rapporteur.js';
import { Organisation, Role, Utilisateur } from '@metier/utilisateur.js';

import config from '../../../knexfile.js';
import { AdaptateurChiffrement } from './adaptateurChiffrement.js';
import { AdaptateurHachage } from './adaptateurHachage.js';
import { AdaptateurProfilAnssi } from './adaptateurProfilAnssi.js';
import { AdaptateurRechercheEntreprise } from './adaptateurRechercheEntreprise.js';
import { UtilisateurBDD } from './utilisateurBDD.js';

const SEPT_CENTS_MILLISECONDES = Temporal.Duration.from({ milliseconds: 700 });

type DonneesUtilisateurEnClair = {
  email: string;
  cguAcceptees: boolean;
  infolettreAcceptee: boolean;
  pixelDeSuiviAccepte?: boolean;
};

export class EntrepotUtilisateurMPAPostgres implements EntrepotUtilisateur {
  knex: Knex.Knex;
  adaptateurProfilAnssi: AdaptateurProfilAnssi;
  adaptateurRechercheEntreprise: AdaptateurRechercheEntreprise;
  adaptateurChiffrement: AdaptateurChiffrement;
  adaptateurHachage: AdaptateurHachage;
  entrepotMesure: EntrepotMesure;
  rapporteur: Rapporteur;

  constructor({
    adaptateurProfilAnssi,
    adaptateurRechercheEntreprise,
    adaptateurHachage,
    adaptateurChiffrement,
    entrepotMesure,
    rapporteur,
  }: {
    adaptateurProfilAnssi: AdaptateurProfilAnssi;
    adaptateurRechercheEntreprise: AdaptateurRechercheEntreprise;
    adaptateurHachage: AdaptateurHachage;
    adaptateurChiffrement: AdaptateurChiffrement;
    entrepotMesure: EntrepotMesure;
    rapporteur: Rapporteur;
  }) {
    this.rapporteur = rapporteur;
    this.knex = Knex(config);
    this.adaptateurProfilAnssi = adaptateurProfilAnssi;
    this.adaptateurRechercheEntreprise = adaptateurRechercheEntreprise;
    this.adaptateurChiffrement = adaptateurChiffrement;
    this.adaptateurHachage = adaptateurHachage;
    this.entrepotMesure = entrepotMesure;
  }

  private chiffreDonneesUtilisateur(utilisateur: Utilisateur): UtilisateurBDD {
    const donneesEnClair: DonneesUtilisateurEnClair = {
      email: utilisateur.email,
      cguAcceptees: utilisateur.cguAcceptees,
      infolettreAcceptee: utilisateur.infolettreAcceptee,
      pixelDeSuiviAccepte: utilisateur.pixelDeSuiviAccepté,
    };
    const donneesChiffrees = this.adaptateurChiffrement.chiffre(donneesEnClair);
    return {
      donnees: donneesChiffrees,
      id_liste_favoris: utilisateur.idListeFavoris,
      email_hache: this.adaptateurHachage.hache(utilisateur.email),
      roles: this.knex.raw('?::jsonb', JSON.stringify(utilisateur.roles)),
      parcours: utilisateur.parcoursActuel() ?? null,
    };
  }

  private dechiffreDonneesUtilisateur(utilisateur: UtilisateurBDD): DonneesUtilisateurEnClair {
    const { donnees } = utilisateur;
    return this.adaptateurChiffrement.dechiffre(donnees) as DonneesUtilisateurEnClair;
  }

  async ajoute(utilisateur: Utilisateur) {
    await this.knex.transaction(async (transaction) => {
      const utilisateursAjoutés = await transaction('utilisateurs')
        .insert(this.chiffreDonneesUtilisateur(utilisateur))
        .onConflict('email_hache')
        .ignore()
        .returning('email_hache');

      if (utilisateursAjoutés.length === 0) {
        throw new UtilisateurDéjàExistant();
      }

      const organisation = await utilisateur.organisation();
      const { prenom, nom, telephone, email, domainesSpecialite } = utilisateur;

      await this.adaptateurProfilAnssi.metsAJour({
        prenom,
        nom,
        telephone,
        email,
        domainesSpecialite,
        organisation,
      });
    });
  }

  private async recupereMesuresPrisesEnCompte(utilisateurBDD: UtilisateurBDD) {
    const priseEnComptePersistees = await this.knex<{
      id_mesure: string;
    }>('prises_en_compte')
      .where('email_utilisateur_hache', utilisateurBDD.email_hache)
      .select('id_mesure');

    const toutesLesMesures = await this.entrepotMesure.tous();
    const mesuresParId = new Map(toutesLesMesures.map((m) => [m.id, m]));

    const mesuresPrisesEnCompte = priseEnComptePersistees
      .map(({ id_mesure }) => mesuresParId.get(id_mesure))
      .filter((m) => !!m);

    return mesuresPrisesEnCompte;
  }

  private async hydrateUtilisateur(utilisateurBDD: UtilisateurBDD) {
    const donnees = this.dechiffreDonneesUtilisateur(utilisateurBDD);
    const profilAnssi = await this.adaptateurProfilAnssi.recupere(donnees.email);
    if (!profilAnssi) {
      this.rapporteur.erreur(`Utilisateur trouvé en base de données sans profil ANSSI : ${utilisateurBDD.email_hache}`);
      return undefined;
    }

    const { prenom, nom, telephone, domainesSpecialite, organisation } = profilAnssi;

    const premièreOrganisation = await this.adaptateurRechercheEntreprise.rechercheOrganisation(
      organisation.siret,
      organisation.departement
    );

    const codeActivite = premièreOrganisation?.codeActivite;
    const codeSecteur = premièreOrganisation?.codeSecteur;
    const codeTrancheEffectif = premièreOrganisation?.codeTrancheEffectif;

    const mesuresPrisesEnCompte = await this.recupereMesuresPrisesEnCompte(utilisateurBDD);

    return new Utilisateur(
      {
        email: donnees.email,
        prenom,
        nom,
        telephone,
        domainesSpecialite,
        cguAcceptees: donnees.cguAcceptees,
        infolettreAcceptee: donnees.infolettreAcceptee,
        pixelDeSuiviAccepté: donnees.pixelDeSuiviAccepte ?? true,
        siretEntite: organisation.siret,
        idListeFavoris: utilisateurBDD.id_liste_favoris,
        organisation: new Organisation({ ...organisation, codeActivite, codeSecteur, codeTrancheEffectif }),
        roles: utilisateurBDD.roles as unknown as Role[],
        mesuresPrisesEnCompte,
        parcours: utilisateurBDD.parcours as Parcours | null,
      },
      this.adaptateurRechercheEntreprise,
      this.adaptateurHachage
    );
  }

  async parEmailHache(emailHache: string): Promise<Utilisateur | undefined> {
    if (!emailHache) return undefined;
    const utilisateurBDD = await this.knex<UtilisateurBDD>('utilisateurs').where({ email_hache: emailHache }).first();
    if (!utilisateurBDD) return undefined;
    return this.hydrateUtilisateur(utilisateurBDD);
  }

  async parIdListeFavoris(idListeFavoris: string): Promise<Utilisateur | undefined> {
    const utilisateurBDD = await this.knex<UtilisateurBDD>('utilisateurs')
      .where({ id_liste_favoris: idListeFavoris })
      .first();
    if (!utilisateurBDD) return undefined;

    return this.hydrateUtilisateur(utilisateurBDD);
  }

  async existe(emailHache: string) {
    const utilisateurBDD = await this.knex<UtilisateurBDD>('utilisateurs').where({ email_hache: emailHache }).first();
    return !!utilisateurBDD;
  }

  async tous() {
    const utilisateursBDD = await this.knex<UtilisateurBDD>('utilisateurs');
    const result: Utilisateur[] = [];
    const enCadence = pThrottle({ limit: 1, interval: SEPT_CENTS_MILLISECONDES.total('milliseconds') });

    for (const utilisateurBDD of utilisateursBDD) {
      const utilisateur = await enCadence(() => this.hydrateUtilisateur(utilisateurBDD))();
      if (utilisateur) result.push(utilisateur);
    }
    return result;
  }

  async taille() {
    const resultat = await this.knex('utilisateurs').count({ count: '*' });
    return Number(resultat[0].count);
  }

  async metsAJour(utilisateur: Utilisateur): Promise<void> {
    await this.knex('utilisateurs').where({ email_hache: utilisateur.emailHache() }).update({
      parcours: utilisateur.parcoursActuel(),
    });
  }
}
