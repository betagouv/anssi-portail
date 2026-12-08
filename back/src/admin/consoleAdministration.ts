import Knex from 'knex';
import pThrottle from 'p-throttle';
import { v7 } from 'uuid';

import { AxiosError } from '@anssi-portail/axios';

import { AdaptateurEmail } from '@metier/adaptateurEmail.js';
import { EntrepotFavori } from '@metier/entrepotFavori.js';
import { EntrepotUtilisateur } from '@metier/entrepotUtilisateur.js';
import { ReponsesTestMaturite } from '@metier/mini-tests/maturite-cyber/resultatTestMaturite.js';
import { EntrepotExigence } from '@metier/nis2/entrepotExigence.js';
import { CodeRégion } from '@metier/referentielRegions.js';
import { CodeSecteur } from '@metier/referentielSecteurs.js';
import { CodeTrancheEffectif } from '@metier/referentielTranchesEffectifEtablissement.js';
import { Utilisateur } from '@metier/utilisateur.js';
import { CompteCree } from '@bus/evenements/compteCree.js';
import { MiseAJourFavorisUtilisateur } from '@bus/miseAJourFavorisUtilisateur.js';
import { AdaptateurChiffrement, fabriqueAdaptateurChiffrement } from '@infra/adaptateurChiffrement.js';
import { fabriqueAdaptateurEmail } from '@infra/adaptateurEmailBrevo.js';
import { adaptateurEnvironnement } from '@infra/adaptateurEnvironnement.js';
import { AdaptateurHachage, fabriqueAdaptateurHachage } from '@infra/adaptateurHachage.js';
import { adaptateurHorloge } from '@infra/adaptateurHorloge.js';
import { adaptateurJournalMemoire } from '@infra/adaptateurJournal.js';
import { adaptateurJournalPostgres } from '@infra/adaptateurJournalPostgres.js';
import { AdaptateurProfilAnssi, fabriqueAdaptateurProfilAnssi } from '@infra/adaptateurProfilAnssi.js';
import { AdaptateurRechercheEntreprise } from '@infra/adaptateurRechercheEntreprise.js';
import { AdaptateurRechercheEntrepriseGouv } from '@infra/adaptateurRechercheEntrepriseGouv.js';
import { EntrepotFavoriPostgres } from '@infra/entrepotFavoriPostgres.js';
import { EntrepotMesurePostgres } from '@infra/entrepotMesurePostgres.js';
import { EntrepotUtilisateurMPAPostgres } from '@infra/entrepotUtilisateurMPAPostgres.js';
import { EntrepotExigenceGrist } from '@infra/nis2/entrepotExigenceGrist.js';
import { rapporteurConsole } from '@infra/rapporteurConsole.js';
import { UtilisateurBDD } from '@infra/utilisateurBDD.js';

import config from '../../knexfile.js';
import { MiseAJourObservatoire } from '../taches/metsAJourObservatoire.js';
import { MigrationChiffrement } from './migrationChiffrement.js';
import { MigrationHash } from './migrationHash.js';

type DonnéesUtilisateurDéchiffrées = {
  email: string;
  emailHaché: string;
  infolettreAcceptee: boolean;
  pixelDeSuiviAccepte?: boolean;
};

const CENT_MILLISECONDES = Temporal.Duration.from({ milliseconds: 100 });
const CENT_CINQUANTE_MILLISECONDES = Temporal.Duration.from({ milliseconds: 150 });

export class ConsoleAdministration {
  private entrepotUtilisateur: EntrepotUtilisateur;
  private adaptateurEmail: AdaptateurEmail;
  private readonly adaptateurChiffrement: AdaptateurChiffrement;
  private readonly adaptateurHachage: AdaptateurHachage;
  private entrepotFavori: EntrepotFavori;
  private adaptateurProfilAnssi: AdaptateurProfilAnssi;
  private adaptateurRechercheEntreprise: AdaptateurRechercheEntreprise;
  private knexJournal: Knex.Knex;
  private knexMSC: Knex.Knex;

  constructor() {
    const adaptateurProfilAnssi = fabriqueAdaptateurProfilAnssi(rapporteurConsole);
    this.adaptateurChiffrement = fabriqueAdaptateurChiffrement(adaptateurEnvironnement);
    this.adaptateurHachage = fabriqueAdaptateurHachage({
      adaptateurEnvironnement,
    });
    this.adaptateurRechercheEntreprise = new AdaptateurRechercheEntrepriseGouv(
      adaptateurEnvironnement,
      rapporteurConsole
    );

    const entrepotExigence: EntrepotExigence = new EntrepotExigenceGrist({
      rapporteur: rapporteurConsole,
      adaptateurEnvironnement,
    });
    const entrepotMesure = new EntrepotMesurePostgres(entrepotExigence);

    this.entrepotUtilisateur = new EntrepotUtilisateurMPAPostgres({
      adaptateurProfilAnssi,
      adaptateurRechercheEntreprise: this.adaptateurRechercheEntreprise,
      adaptateurChiffrement: this.adaptateurChiffrement,
      adaptateurHachage: this.adaptateurHachage,
      entrepotMesure,
      rapporteur: rapporteurConsole,
    });
    this.adaptateurEmail = fabriqueAdaptateurEmail(adaptateurEnvironnement, adaptateurHorloge, rapporteurConsole);
    this.entrepotFavori = new EntrepotFavoriPostgres({
      adaptateurHachage: this.adaptateurHachage,
    });
    this.adaptateurProfilAnssi = adaptateurProfilAnssi;
    const configDuJournal = {
      client: 'pg',
      connection: process.env.BASE_DONNEES_JOURNAL_URL_SERVEUR,
      pool: {
        min: 0,
        max: Number.parseInt(process.env.BASE_DONNEES_JOURNAL_POOL_CONNEXION_MAX || '0'),
      },
    };
    this.knexJournal = Knex(configDuJournal);
    this.knexMSC = Knex(config);
  }

  static async rattrapage<T>(
    collectionARattraper: T[],
    fonctionMessageErreur: (item: T) => string,
    fonctionRattrapage: (item: T) => Promise<void>
  ) {
    let rapportExecution = '';
    let iteration = 1;

    for (const item of collectionARattraper) {
      process.stdout.write(`\r${iteration}/${collectionARattraper.length}`);
      try {
        await fonctionRattrapage(item);
      } catch (e) {
        let raisonErreur;
        if (e instanceof AxiosError) {
          raisonErreur = `[${e?.response?.status}]: ${e?.response?.data?.message}`;
        } else {
          raisonErreur = JSON.stringify(e);
        }
        rapportExecution += `${fonctionMessageErreur(item)}: ${raisonErreur}\n`;
      }
      iteration += 1;
    }
    console.log(`\n${rapportExecution}`);
  }

  async rattrapageProfilContactBrevo(email: string, haché: boolean = false) {
    const unUtilisateur = await this.entrepotUtilisateur.parEmailHache(
      haché ? email : this.adaptateurHachage.hache(email)
    );
    if (!unUtilisateur) {
      console.log('Utilisateur non trouvé');
      return;
    }

    const afficheErreur = (utilisateur: Utilisateur) => `Erreur pour ${utilisateur.email}`;

    const rattrapeUtilisateur = async (utilisateur: Utilisateur) => {
      const { prenom, nom, email, infolettreAcceptee, pixelDeSuiviAccepté, telephone } = utilisateur;
      await this.adaptateurEmail.creeContactBrevo({
        prenom,
        nom,
        email,
        infoLettre: infolettreAcceptee,
        pixelDeSuiviAccepté,
        telephone,
      });
    };

    return ConsoleAdministration.rattrapage([unUtilisateur], afficheErreur, rattrapeUtilisateur);
  }

  async traiteUtilisateursEnLot(
    fonctionRetour: (donnéesUtilisateurs: DonnéesUtilisateurDéchiffrées[]) => Promise<void>,
    tailleLot: number = 500
  ) {
    let lotCourant = 0;
    let lotUtilisateurs: UtilisateurBDD[];
    do {
      lotUtilisateurs = await this.knexMSC('utilisateurs')
        .offset(lotCourant * tailleLot)
        .limit(tailleLot);
      console.info(`Traitement du lot ${lotCourant + 1} : ${lotUtilisateurs.length} utilisateurs ...`);

      const donneesDechiffrees = lotUtilisateurs
        .map((u) => {
          try {
            return {
              ...this.adaptateurChiffrement.dechiffre(u.donnees),
              emailHaché: u.email_hache,
            } as DonnéesUtilisateurDéchiffrées;
          } catch {
            console.error('Erreur déchiffrement : ', u.email_hache);
            return null;
          }
        })
        .filter((d) => !!d);

      await fonctionRetour(donneesDechiffrees);

      lotCourant++;
    } while (lotUtilisateurs.length === tailleLot);
    console.info('Traitement terminé');
  }

  async rattrapageDeTousLesProfilsContactBrevo(tailleLot: number = 500) {
    await this.traiteUtilisateursEnLot(async (donneesDechiffrees) => {
      const correspondanceEmailsInfolettre = donneesDechiffrees.reduce(
        (map, donnee) => {
          map.set(donnee.email, donnee.infolettreAcceptee);
          return map;
        },
        new Map() as Map<string, boolean>
      );

      const correspondanceEmailsPixelDeSuivi = donneesDechiffrees.reduce(
        (map, donnee) => {
          map.set(donnee.email, donnee.pixelDeSuiviAccepte ?? true);
          return map;
        },
        new Map() as Map<string, boolean>
      );

      const profilsAnssi = await this.adaptateurProfilAnssi.recherche({
        emails: Array.from(correspondanceEmailsInfolettre.keys()),
      });
      const enCadence = pThrottle({ limit: 1, interval: CENT_MILLISECONDES.total('milliseconds') });

      for (const { email, nom, prenom, telephone } of profilsAnssi) {
        try {
          await enCadence(() =>
            this.adaptateurEmail.creeContactBrevo({
              prenom,
              nom,
              email,
              infoLettre: correspondanceEmailsInfolettre.get(email) ?? false,
              pixelDeSuiviAccepté: correspondanceEmailsPixelDeSuivi.get(email) ?? true,
              telephone,
            })
          )();
        } catch (e) {
          console.error('Erreur mise à jour brevo : ', e);
        }
      }
    }, tailleLot);
  }

  async rattrapageMAJFavorisUtilisateurs(persiste: boolean = false) {
    const journal = persiste ? adaptateurJournalPostgres() : adaptateurJournalMemoire;

    const tousUtilisateurs = await this.entrepotUtilisateur.tous();
    const tousEvenementsUtilisateurs: MiseAJourFavorisUtilisateur[] = tousUtilisateurs.map(
      (utilisateur) => new MiseAJourFavorisUtilisateur({ utilisateur })
    );
    const constitueListeIdFavorisUtilisateur = async (utilisateur: Utilisateur) => {
      return (await this.entrepotFavori.tousCeuxDeUtilisateur(utilisateur)).map(({ idItemCyber }) => idItemCyber);
    };

    const rattrapeEvenement = async (evenement: MiseAJourFavorisUtilisateur) =>
      journal.consigneEvenement({
        type: 'MISE_A_JOUR_FAVORIS_UTILISATEUR',
        donnees: {
          idUtilisateur: this.adaptateurHachage.hache(evenement.utilisateur.email),
          listeIdFavoris: await constitueListeIdFavorisUtilisateur(evenement.utilisateur),
        },
        date: adaptateurHorloge.maintenant(),
      });

    const afficheErreur = (evenement: MiseAJourFavorisUtilisateur) => `Erreur pour ${evenement.utilisateur.email}`;

    return ConsoleAdministration.rattrapage(tousEvenementsUtilisateurs, afficheErreur, rattrapeEvenement);
  }

  async genereTousEvenementsNouvelUtilisateurInscrit(persiste: boolean = false) {
    const journal = persiste ? adaptateurJournalPostgres() : adaptateurJournalMemoire;

    const tousUtilisateurs = await this.entrepotUtilisateur.tous();
    const tousEvenementsUtilisateurs: CompteCree[] = tousUtilisateurs.map(
      ({ email, prenom, nom, infolettreAcceptee, pixelDeSuiviAccepté }) =>
        new CompteCree({
          email,
          prenom,
          nom,
          infoLettre: infolettreAcceptee,
          pixelDeSuiviAccepté,
        })
    );
    const rattrapeEvenement = (evenement: CompteCree) =>
      journal.consigneEvenement({
        type: 'NOUVEL_UTILISATEUR_INSCRIT',
        donnees: {
          idUtilisateur: this.adaptateurHachage.hache(evenement.email),
        },
        date: adaptateurHorloge.maintenant(),
      });

    const afficheErreur = (evenement: CompteCree) => `Erreur pour ${evenement.email}`;

    return ConsoleAdministration.rattrapage(tousEvenementsUtilisateurs, afficheErreur, rattrapeEvenement);
  }

  async corrigeEvenementsAvecMailEnClair() {
    process.stdout.write('Migration des événements PROPRIETE_TEST_REVENDIQUEE avec email en clair\n');
    await this.knexJournal.transaction(async (trx) => {
      const evenements = await trx('journal_msc.evenements').where('type', 'PROPRIETE_TEST_REVENDIQUEE');
      process.stdout.write('\n');
      let compteur = 0;

      const majEvenements = evenements.map(({ id, donnees }, index) => {
        process.stdout.write(
          `\rConstruction des données: ${((index / evenements.length) * 100.0).toFixed(
            2
          )}% (${index}/${evenements.length})`
        );

        const nouvellesDonnees = {
          ...donnees,
          idUtilisateur: this.adaptateurHachage.hache(donnees.emailUtilisateur),
        };
        delete nouvellesDonnees.emailUtilisateur;

        return trx('journal_msc.evenements')
          .where({ id })
          .update({ donnees: nouvellesDonnees })
          .then(() => {
            compteur += 1;
            process.stdout.write(
              `\rExécution des promesses: ${((compteur / evenements.length) * 100.0).toFixed(
                2
              )}% (${compteur}/${evenements.length})`
            );
          });
      });

      process.stdout.write('\n');
      await Promise.all(majEvenements);
      process.stdout.write('\n');
      process.stdout.write('Fin de la migration des événements\n');
    });
  }

  async corrigeEvenementsAvecMauvaisePageSource() {
    process.stdout.write(
      'Migration des événements qui ont des données -> suivi -> source à /guides/guide-dhygiene-informatique-encart-lien-vers-demande-diagnostic \n'
    );
    await this.knexJournal.transaction(async (trx) => {
      const ancienneSource = '/guides/guide-dhygiene-informatique-encart-lien-vers-demande-diagnostic';
      const nouvelleSource = '/guides/guide-dhygiene-informatique-encart-lien-vers-parcours-cyberdepart';

      return trx('evenements')
        .withSchema('journal_msc')
        .whereIn('type', ['PARCOURS_REJOINT', 'NOUVEL_UTILISATEUR_INSCRIT'])
        .whereRaw("donnees->'suivi'->>'source' = ?", [ancienneSource])
        .update({
          donnees: trx.raw("jsonb_set(donnees, '{suivi,source}', to_jsonb(?::text))", [nouvelleSource]),
        });
    });
  }

  async migreLesHashSha256DuJournal() {
    const leHashHMACCorrespondantA = async (leHash256: string) => {
      const ligne = await this.knexMSC('utilisateurs').where({ email_hache_256: leHash256 }).first();
      return ligne ? ligne.email_hache : null;
    };

    process.stdout.write('Migration des événements avec email hachés avec algo SHA256\n');
    await this.knexJournal.transaction(async (trx) => {
      const evenements = await trx('journal_msc.evenements').whereRaw("donnees->>'idUtilisateur' IS NOT NULL");
      process.stdout.write('\n');
      let compteur = 0;

      await this.knexJournal.transaction(async (trx) => {
        const majEvenements = evenements.map(({ id, donnees }, index) => {
          process.stdout.write(
            `\rConstruction des données: ${((index / evenements.length) * 100.0).toFixed(
              2
            )}% (${index}/${evenements.length})`
          );

          return leHashHMACCorrespondantA(donnees.idUtilisateur).then((emailHacheAvecHMAC) => {
            if (!emailHacheAvecHMAC) {
              return new Promise((resolve) => resolve(null));
            }

            const nouvellesDonnees = {
              ...donnees,
              idUtilisateur: emailHacheAvecHMAC,
            };

            return trx('journal_msc.evenements')
              .where({ id })
              .update({ donnees: nouvellesDonnees })
              .then(() => {
                compteur += 1;
                process.stdout.write(
                  `\rExécution des promesses: ${((compteur / evenements.length) * 100.0).toFixed(
                    2
                  )}% (${compteur}/${evenements.length})`
                );
              });
          });
        });

        process.stdout.write('\n');
        await Promise.all(majEvenements);
        process.stdout.write('\n');
        process.stdout.write('Fin de la migration des événements\n');
      });
    });
  }

  async sauvegardeLesEmpreintesDesSecretsDeHachage() {
    await this.knexMSC.transaction(async (trx) => {
      const tousLesSecretsDeHachage = adaptateurEnvironnement.hachage.tousLesSecretsDeHachage();

      const maj = tousLesSecretsDeHachage.map(async ({ version, secret }) => {
        const empreinte = await this.adaptateurHachage.hacheBCrypt(secret);
        return trx('secrets_hachage').insert({ version, empreinte }).onConflict().ignore();
      });

      await Promise.all(maj);
    });
  }

  async chiffreDonneesChaCha20() {
    await this.knexMSC.transaction(async (trx) => {
      const tousLesUtilisateurs = await trx('utilisateurs');

      const promesses = tousLesUtilisateurs.map(({ donnees, email_hache }) => {
        const donneesEnClair = {
          email: donnees.email,
          cguAcceptees: donnees.cguAcceptees,
          infolettreAcceptee: donnees.infolettreAcceptee,
        };
        const donneesChiffrees = this.adaptateurChiffrement.chiffre(donneesEnClair);
        return trx('utilisateurs').where({ email_hache }).update({ donnees: donneesChiffrees });
      });

      await Promise.all(promesses);
    });
  }

  async rattrapageDonneesOrganisationDansResultatTest() {
    process.stdout.write(
      "Rattrapage des résultats de tests ayant un utilisateur mais sans informations d'organisation\n"
    );
    await this.knexMSC.transaction(async (trx) => {
      const resultatsAvecUneInfoManquante = await trx('resultats_test')
        .where({ type_test: 'maturité cyber' })
        .whereRaw(
          `email_utilisateur_hache IS NOT NULL
        AND (region IS NULL
          OR secteur IS NULL
          OR taille_organisation IS NULL)`
        );

      process.stdout.write(`...${resultatsAvecUneInfoManquante.length} résultats à rattraper...\n`);

      const enCadence = pThrottle({
        limit: 1,
        interval: CENT_CINQUANTE_MILLISECONDES.total('milliseconds'),
      }); // rate limit à 7 requetes/s
      const promesses = resultatsAvecUneInfoManquante.map(
        enCadence(async ({ id, region, secteur, taille_organisation, email_utilisateur_hache }) => {
          const utilisateur = await this.entrepotUtilisateur.parEmailHache(email_utilisateur_hache);
          if (!utilisateur) {
            return Promise.resolve();
          }
          const { codeRegion, codeSecteur, codeTrancheEffectif } =
            (await this.adaptateurRechercheEntreprise.rechercheOrganisation(utilisateur.siretEntite, null)) ?? {};
          return trx('resultats_test')
            .where({ id })
            .update({
              region: region ?? codeRegion,
              secteur: secteur ?? codeSecteur,
              taille_organisation: taille_organisation ?? codeTrancheEffectif,
            });
        })
      );
      await Promise.all(promesses);
    });

    process.stdout.write('Fin du rattrapage des résultats\n');
  }

  async regenereEvenementsTestRealiseAvecId(persiste: boolean = false) {
    await this.knexJournal.transaction(async (trx) => {
      await trx('journal_msc.evenements').where('type', 'TEST_REALISE').delete();
    });

    const journal = persiste ? adaptateurJournalPostgres() : adaptateurJournalMemoire;

    type DonneesResultatPourRattrapage = {
      id: string;
      region: CodeRégion | undefined;
      secteur: CodeSecteur | undefined;
      taille_organisation: CodeTrancheEffectif | undefined;
      reponses: ReponsesTestMaturite;
      code_session_groupe?: string;
      date_realisation: Date | undefined;
    };

    const resultats: DonneesResultatPourRattrapage[] = (await this.knexMSC.transaction(async (trx) => {
      return trx('resultats_test').where({ type_test: 'maturité cyber' });
    }))!;

    if (!resultats) {
      process.stdout.write('resultats est void\n');
      return;
    }
    const afficheErreur = (resultat: DonneesResultatPourRattrapage) => `Erreur pour ${resultat.id}`;

    await ConsoleAdministration.rattrapage(
      resultats,
      afficheErreur,
      async ({ id, region, secteur, taille_organisation, reponses, code_session_groupe, date_realisation }) => {
        await journal.consigneEvenement({
          type: 'TEST_REALISE',
          donnees: {
            codeSessionGroupe: code_session_groupe,
            idResultatTest: id,
            region,
            reponses,
            secteur,
            tailleOrganisation: taille_organisation,
          },
          date: date_realisation
            ? Temporal.Instant.fromEpochMilliseconds(date_realisation.getTime())
            : adaptateurHorloge.maintenant(),
        });
      }
    );
  }

  async migreTousLesHaches(version: number, sel: string) {
    await new MigrationHash().migreTout(version, sel);
  }

  async remplaceLaCleDeChiffrement(ancienneCle: string, nouvelleCle: string) {
    await new MigrationChiffrement(adaptateurEnvironnement).remplaceLaCleDeChiffrement(ancienneCle, nouvelleCle);
    console.log('Remplacement terminé');
  }

  async ajouteRoleDeGestionGuide(email: string) {
    const emailHache = this.adaptateurHachage.hache(email);
    const utilisateur = await this.knexMSC('utilisateurs').where({ email_hache: emailHache });
    if (utilisateur.length === 0) {
      console.log('Aucun utilisateur trouvé');
      return;
    }
    const nouveauxRoles = new Set(utilisateur[0].roles).add('GESTION_GUIDES');

    const nombreMiseAJour = await this.knexMSC('utilisateurs')
      .where({ email_hache: emailHache })
      .update({
        roles: this.knexMSC.raw('?::jsonb', JSON.stringify([...nouveauxRoles])),
      });
    console.log('Lignes mises à jour  :', nombreMiseAJour);
  }

  async supprimeRoleDeGestionGuide(email: string) {
    const emailHache = this.adaptateurHachage.hache(email);
    const utilisateur = await this.knexMSC('utilisateurs').where({ email_hache: emailHache });
    if (utilisateur.length === 0) {
      console.log('Aucun utilisateur trouvé');
      return;
    }

    const nouveauxRoles = utilisateur[0].roles.filter((role: string) => role !== 'GESTION_GUIDES');

    const nombreMiseAJour = await this.knexMSC('utilisateurs')
      .where({ email_hache: emailHache })
      .update({
        roles: this.knexMSC.raw('?::jsonb', JSON.stringify(nouveauxRoles)),
      });
    console.log('Lignes mises à jour  :', nombreMiseAJour);
  }

  async chercheUtilisateursSansProfilAnssi(tailleLot: number = 500) {
    await this.traiteUtilisateursEnLot(async (donneesDechiffrees) => {
      const emails = donneesDechiffrees.map((d) => d.email.toLowerCase());

      const profilsAnssi = await this.adaptateurProfilAnssi.recherche({ emails });

      const emailsAvecProfilsAnssi = profilsAnssi.map((p) => p.email.toLowerCase());

      emails.forEach((email) => {
        if (emailsAvecProfilsAnssi.indexOf(email) === -1) {
          console.log('Utilisateur trouvé sans profil ANSSI', email);
        }
      });
    }, tailleLot);
  }

  async supprimeUtilisateursSansProfilAnssi(persiste: boolean = false, tailleLot: number = 500) {
    const emailUtilisateursÀSupprimer: Pick<DonnéesUtilisateurDéchiffrées, 'email' | 'emailHaché'>[] = [];
    await this.traiteUtilisateursEnLot(async (donneesDechiffrees) => {
      const emails = donneesDechiffrees.map((d) => d.email.toLowerCase());

      const profilsAnssi = await this.adaptateurProfilAnssi.recherche({ emails });

      const emailsAvecProfilsAnssi = new Set(profilsAnssi.map((p) => p.email.toLowerCase()));

      donneesDechiffrees.forEach(({ email, emailHaché }) => {
        if (!emailsAvecProfilsAnssi.has(email.toLowerCase())) {
          emailUtilisateursÀSupprimer.push({ email, emailHaché });
        }
      });
    }, tailleLot);
    const emailsSupprimés = emailUtilisateursÀSupprimer.map(({ email }) => email);
    if (persiste) {
      await this.knexMSC('utilisateurs')
        .delete()
        .whereIn(
          'email_hache',
          emailUtilisateursÀSupprimer.map((e) => e.emailHaché)
        );
      console.info(`Suppression des comptes utilisateurs sans profil ANSSI suivant: ${emailsSupprimés}`);
    } else {
      console.info(`${emailsSupprimés} seront supprimés`);
    }
  }

  async metsAJourObservatoire() {
    const urlObservatoire = adaptateurEnvironnement.observatoire.urlServeur();
    if (!urlObservatoire) {
      console.error("La variable BASE_DONNEES_OBSERVATOIRE_URL_SERVEUR n'est pas renseignée");
      return;
    }

    const knexObservatoire = Knex({ client: 'pg', connection: urlObservatoire });
    try {
      const trace = await new MiseAJourObservatoire({
        knexObservatoire,
        knexMSC: this.knexMSC,
        knexJournal: this.knexJournal,
        adaptateurChiffrement: this.adaptateurChiffrement,
        adaptateurHachage: this.adaptateurHachage,
        adaptateurProfilAnssi: this.adaptateurProfilAnssi,
        adaptateurRechercheEntreprise: this.adaptateurRechercheEntreprise,
      }).execute();
      trace.forEach((ligne) => console.log(ligne));
    } finally {
      await knexObservatoire.destroy();
    }
  }

  async supprimeUtilisateurParEmail(email: string, persiste: boolean = false) {
    const emailHaché = this.adaptateurHachage.hache(email);

    try {
      await this.knexMSC.transaction(async (trx) => {
        const nbFavoris = await trx('favoris').delete().where({ email_utilisateur_hache: emailHaché });
        console.log('Nombre de favoris impactés', nbFavoris);

        const nbResultatsTest = await trx('resultats_test').delete().where({ email_utilisateur_hache: emailHaché });
        console.log('Nombre de résultats de test impactés', nbResultatsTest);

        const nbPrisesEnCompte = await trx('prises_en_compte').delete().where({ email_utilisateur_hache: emailHaché });
        console.log('Nombre de prises en compte impactées', nbPrisesEnCompte);

        const nbUtilisateurs = await trx('utilisateurs').delete().where({ email_hache: emailHaché });
        console.log("Nombre d'utilisateurs", nbUtilisateurs);
        if (!persiste) {
          trx.rollback();
        }
      });
    } catch (erreur) {
      if (persiste) {
        console.error('Erreur lors de la suppression : ', erreur);
      }
    }
  }

  async rattrapeMiniTests() {
    const questionnairesVraiFauxRealisés = await this.knexJournal.raw(`SELECT
  donnees ->> 'idUtilisateur' AS id_utilisateur,
  donnees ->> 'idCorrélation' AS id_correlation,
  count(*) || '/6' AS score,
  max(date) date_realisation
FROM
  journal_msc.evenements
WHERE
  type = 'QUESTIONNAIRE_VRAI_FAUX_REPONSE_SOUMISE'
  AND donnees ->> 'idUtilisateur' IS NOT NULL
  AND donnees ->> 'réponseCorrecte' = 'true'
  AND date < '2026-11-22'
  AND donnees ->> 'idCorrélation' IN (
    SELECT
      donnees ->> 'idCorrélation'
    FROM
      journal_msc.evenements
    WHERE
      type = 'QUESTIONNAIRE_VRAI_FAUX_TERMINE'
  )
GROUP BY
  donnees ->> 'idUtilisateur',
  donnees ->> 'idCorrélation',
  type
ORDER BY
  max(date) DESC`);

    for (const résultat of questionnairesVraiFauxRealisés.rows) {
      await this.knexMSC('resultats_test')
        .insert({
          id: résultat.id_correlation,
          date_realisation: résultat.date_realisation,
          email_utilisateur_hache: résultat.id_utilisateur,
          type_test: 'vrai-faux',
          score: résultat.score,
        })
        .onConflict()
        .ignore();
    }

    const testsHameçonnageRealisés = await this.knexJournal.raw(`SELECT
  donnees ->> 'idUtilisateur' AS id_utilisateur,
  donnees ->> 'idCorrélation' AS id_correlation,
  count(*) || '/9' AS score,
  max(date) date_realisation
FROM
  journal_msc.evenements
WHERE
  type = 'TEST_HAMECONNAGE_REPONSE_SOUMISE'
  AND donnees ->> 'idUtilisateur' IS NOT NULL
  AND donnees ->> 'réponseCorrecte' = 'true'
  AND date < '2026-11-22'
  AND donnees ->> 'idCorrélation' IN (
    SELECT
      donnees ->> 'idCorrélation'
    FROM
      journal_msc.evenements
    WHERE
      type = 'TEST_HAMECONNAGE_TERMINE'
  )
GROUP BY
  donnees ->> 'idUtilisateur',
  donnees ->> 'idCorrélation',
  type
ORDER BY
  max(date) DESC`);

    for (const résultat of testsHameçonnageRealisés.rows) {
      await this.knexMSC('resultats_test')
        .insert({
          id: résultat.id_correlation,
          date_realisation: résultat.date_realisation,
          email_utilisateur_hache: résultat.id_utilisateur,
          type_test: 'hameçonnage',
          score: résultat.score,
        })
        .onConflict()
        .ignore();
    }

    const reflexesCyberRealisés = await this.knexJournal.raw(`SELECT
  donnees ->> 'idUtilisateur' AS id_utilisateur,
  donnees ->> 'idCorrélation' AS id_correlation,
  count(*) || '/6' AS score,
  max(date) date_realisation
FROM
  journal_msc.evenements
WHERE
  type = 'SIMULATION_REFLEXES_CYBER_REPONSE_SOUMISE'
  AND donnees ->> 'idUtilisateur' IS NOT NULL
  AND donnees ->> 'réflexe' = 'bon'
  AND date < '2026-11-22'
  AND donnees ->> 'idCorrélation' IN (
    SELECT
      donnees ->> 'idCorrélation'
    FROM
      journal_msc.evenements
    WHERE
      type = 'SIMULATION_REFLEXES_CYBER_TERMINEE'
  )
GROUP BY
  donnees ->> 'idUtilisateur',
  donnees ->> 'idCorrélation',
  type
ORDER BY
  max(date) DESC`);

    for (const résultat of reflexesCyberRealisés.rows) {
      await this.knexMSC('resultats_test')
        .insert({
          id: résultat.id_correlation,
          date_realisation: résultat.date_realisation,
          email_utilisateur_hache: résultat.id_utilisateur,
          type_test: 'réflexes cyber',
          score: résultat.score,
        })
        .onConflict()
        .ignore();
    }

    const testsExpositionRealisés = await this.knexJournal.raw(`SELECT
  donnees ->> 'idUtilisateur' AS id_utilisateur,
  max(date) date_realisation
FROM
  journal_msc.evenements
WHERE
  type = 'TEST_EXPOSITION_REALISE'
  AND donnees ->> 'idUtilisateur' IS NOT NULL
  AND date < '2026-11-22'
GROUP BY
  donnees ->> 'idUtilisateur',
  type
ORDER BY
  max(date) DESC`);

    for (const résultat of testsExpositionRealisés.rows) {
      await this.knexMSC('resultats_test').insert(
        this.knexMSC
          .select(
            this.knexMSC.raw('?', [v7()]),
            this.knexMSC.raw('?', [résultat.date_realisation]),
            this.knexMSC.raw('?', [résultat.id_utilisateur]),
            this.knexMSC.raw('?', ['exposition']),
            this.knexMSC.raw('?', [null])
          )
          .whereNotExists(
            this.knexMSC('resultats_test').select(this.knexMSC.raw('1')).where({
              date_realisation: résultat.date_realisation,
              email_utilisateur_hache: résultat.id_utilisateur,
              type_test: 'exposition',
            })
          ),
        ['id', 'date_realisation', 'email_utilisateur_hache', 'type_test', 'score']
      );
    }
  }
}
