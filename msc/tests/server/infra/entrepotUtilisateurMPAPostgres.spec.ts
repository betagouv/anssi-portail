import {
  fauxAdaptateurHachage,
  fauxAdaptateurProfilAnssi,
  fauxAdaptateurRechercheEntreprise,
  fauxRapporteur,
} from '#tests/support/fauxObjets';
import { jeanneDupont } from '#tests/support/objetsPretsALEmploi';
import { EntrepotMesureMemoire } from '#tests/support/persistance/entrepotMesureMemoire';
import { describe, expect, it, vi } from 'vitest';

import { UtilisateurDéjàExistant } from '@metier/entrepotUtilisateur.js';
import { ObjetChiffre } from '@infra/adaptateurChiffrement.js';
import { AdaptateurProfilAnssi } from '@infra/adaptateurProfilAnssi.js';
import { EntrepotUtilisateurMPAPostgres } from '@infra/entrepotUtilisateurMPAPostgres.js';

const { insert, first, select, returning } = vi.hoisted(() => ({
  insert: vi.fn().mockResolvedValue(undefined),
  first: vi.fn().mockResolvedValue(undefined),
  select: vi.fn().mockResolvedValue([]),
  returning: vi.fn().mockResolvedValue([{ email_hache: 'hache' }]),
}));

vi.mock('knex', () => ({
  default: vi.fn(() => {
    const requêteTransactionnelle = (prépareInsertion: (données: unknown) => void) => () => ({
      insert: (données: unknown) => ({
        onConflict: () => ({
          ignore: () => ({
            returning: async () => {
              const lignes = await returning();
              if (lignes.length) prépareInsertion(données);
              return lignes;
            },
          }),
        }),
      }),
    });

    return Object.assign(
      vi.fn(() => ({ insert, where: vi.fn(() => ({ first, select })) })),
      {
        raw: vi.fn(),
        transaction: async (exécute: (requête: ReturnType<typeof requêteTransactionnelle>) => Promise<void>) => {
          let donnéesÀInsérer: unknown;
          await exécute(
            requêteTransactionnelle((données) => {
              donnéesÀInsérer = données;
            })
          );

          // Le mock n’enregistre l’insertion qu’à la validation de la transaction.
          if (donnéesÀInsérer !== undefined) await insert(donnéesÀInsérer);
        },
      }
    );
  }),
}));

describe("L'entrepôt utilisateur MPA Postgres", () => {
  const adaptateurChiffrement = {
    chiffre: <T>(_: T) => ({ iv: '', aad: '', donnees: '', tag: '' }),
    dechiffre: <T>(_: ObjetChiffre): T =>
      ({ email: 'jeanne.dupont@mail.fr', cguAcceptees: true, infolettreAcceptee: false }) as T,
  };

  it("n'ajoute pas l'utilisateur dans la BDD si MPA échoue", async () => {
    const adaptateurProfilAnssi: AdaptateurProfilAnssi = {
      ...fauxAdaptateurProfilAnssi,
      metsAJour: () => {
        throw new Error();
      },
    };
    const entrepôt = new EntrepotUtilisateurMPAPostgres({
      adaptateurProfilAnssi,
      adaptateurRechercheEntreprise: fauxAdaptateurRechercheEntreprise,
      adaptateurHachage: fauxAdaptateurHachage,
      adaptateurChiffrement,
      entrepotMesure: new EntrepotMesureMemoire(),
      rapporteur: fauxRapporteur,
    });

    await expect(entrepôt.ajoute(jeanneDupont)).rejects.toThrow();

    expect(insert).not.toHaveBeenCalled();
  });

  it('ne met pas à jour MPA si le compte existe déjà', async () => {
    returning.mockResolvedValueOnce([]);
    const metsAJour = vi.fn();
    const entrepôt = new EntrepotUtilisateurMPAPostgres({
      adaptateurProfilAnssi: { ...fauxAdaptateurProfilAnssi, metsAJour },
      adaptateurRechercheEntreprise: fauxAdaptateurRechercheEntreprise,
      adaptateurHachage: fauxAdaptateurHachage,
      adaptateurChiffrement,
      entrepotMesure: new EntrepotMesureMemoire(),
      rapporteur: fauxRapporteur,
    });

    await expect(entrepôt.ajoute(jeanneDupont)).rejects.toBeInstanceOf(UtilisateurDéjàExistant);
    expect(metsAJour).not.toHaveBeenCalled();
  });

  it("hydrate l'utilisateur sans codes d'organisation si la recherche d'organisations ne renvoie rien", async () => {
    first.mockResolvedValue({
      email_hache: 'hache',
      donnees: {},
      id_liste_favoris: undefined,
      roles: [],
      parcours: null,
    });

    const entrepôt = new EntrepotUtilisateurMPAPostgres({
      adaptateurProfilAnssi: {
        ...fauxAdaptateurProfilAnssi,
        recupere: async () => ({
          email: 'jeanne.dupont@mail.fr',
          prenom: 'Jeanne',
          nom: 'Dupont',
          domainesSpecialite: [],
          organisation: { nom: 'Mon organisation', siret: '12345678901234', departement: '33' },
        }),
      },
      adaptateurRechercheEntreprise: {
        ...fauxAdaptateurRechercheEntreprise,
        rechercheOrganisation: async () => undefined,
      },
      adaptateurHachage: fauxAdaptateurHachage,
      adaptateurChiffrement,
      entrepotMesure: new EntrepotMesureMemoire(),
      rapporteur: fauxRapporteur,
    });

    const utilisateur = await entrepôt.parEmailHache('hache');

    const organisation = await utilisateur!.organisation();
    expect(organisation.codeActivite).toBeUndefined();
    expect(organisation.codeSecteur).toBeUndefined();
    expect(organisation.codeTrancheEffectif).toBeUndefined();
  });
});
