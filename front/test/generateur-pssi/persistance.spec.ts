import { describe, expect, it } from 'vitest';

import { créeDonnéesInitiales } from '@generateur-pssi/etat/donneesInitiales';
import { EtatPssi } from '@generateur-pssi/etat/etatPssi.svelte';
import { restaureBrouillon, versionBrouillon } from '@generateur-pssi/persistance/restaureBrouillon';
import {
  cléBrouillon,
  effaceBrouillon,
  enregistreBrouillon,
  litBrouillon,
} from '@generateur-pssi/persistance/stockageBrouillon';
import { politiquesSécurité } from '@generateur-pssi/referentiels/politiques';

const stockageFactice = (contenu: Record<string, string> = {}) => ({
  contenu,
  getItem: (clé: string) => contenu[clé] ?? null,
  setItem: (clé: string, valeur: string) => {
    contenu[clé] = valeur;
  },
  removeItem: (clé: string) => {
    delete contenu[clé];
  },
});

const stockageQuiRefuse = {
  getItem: (): string | null => {
    throw new Error('refusé');
  },
  setItem: (): void => {
    throw new Error('quota dépassé');
  },
  removeItem: (): void => {
    throw new Error('refusé');
  },
};

const enveloppe = (données: unknown, étape: unknown = 1) => ({ version: versionBrouillon, étape, données });

describe('Le brouillon du générateur de PSSI', () => {
  describe('enregistré puis relu', () => {
    it('redonne les mêmes données et la même étape', () => {
      const stockage = stockageFactice();
      const données = créeDonnéesInitiales();
      données.organisation.nom = 'Mairie de Lyon';
      données.organisation.secteurs = ['Énergie', 'Transports'];
      données.organisation.réglementations.nis2 = 'essentielle';
      données.gouvernance.dirigeant.engagements[0].coché = true;
      données.gouvernance.rôles[0].titulaire = 'Jeanne';
      données.objectifs.politiques[politiquesSécurité[0].id].règlesRetenues[0] = false;
      données.revue.fréquence = 'trimestrielle';

      expect(enregistreBrouillon(données, 4, stockage)).toBe(true);

      expect(litBrouillon(stockage)).toEqual({ données, étape: 4 });
    });

    it("est enregistré sous la clé 'generateur-pssi'", () => {
      const stockage = stockageFactice();

      enregistreBrouillon(créeDonnéesInitiales(), 1, stockage);

      expect(Object.keys(stockage.contenu)).toEqual(['generateur-pssi']);
      expect(cléBrouillon).toBe('generateur-pssi');
    });

    it('est effacé par effaceBrouillon', () => {
      const stockage = stockageFactice();
      enregistreBrouillon(créeDonnéesInitiales(), 1, stockage);

      effaceBrouillon(stockage);

      expect(litBrouillon(stockage)).toBeUndefined();
    });
  });

  describe('quand le stockage est inutilisable', () => {
    it('ne lève pas d’erreur en lecture et en effacement', () => {
      expect(litBrouillon(stockageQuiRefuse)).toBeUndefined();
      expect(() => effaceBrouillon(stockageQuiRefuse)).not.toThrow();
    });

    it("signale l'échec de l'écriture", () => {
      expect(enregistreBrouillon(créeDonnéesInitiales(), 1, stockageQuiRefuse)).toBe(false);
    });
  });

  describe('quand le contenu lu est inexploitable', () => {
    it.each([
      ['un JSON invalide', '{pas du json'],
      ['une valeur qui n’est pas un objet', '42'],
      ['null', 'null'],
      ['un tableau', '[]'],
      ['une version inconnue', JSON.stringify({ version: 99, étape: 1, données: {} })],
      ['une version supérieure', JSON.stringify({ version: versionBrouillon + 1, étape: 1, données: {} })],
      ['des données absentes', JSON.stringify({ version: versionBrouillon, étape: 1 })],
      ['des données qui ne sont pas un objet', JSON.stringify(enveloppe('texte'))],
    ])('ignore %s', (_, contenu) => {
      expect(litBrouillon(stockageFactice({ [cléBrouillon]: contenu }))).toBeUndefined();
    });
  });

  describe('restauré depuis des données non fiables', () => {
    it('garde les valeurs par défaut pour des données vides', () => {
      const restauré = restaureBrouillon(enveloppe({}));

      expect(restauré?.données.organisation).toEqual(créeDonnéesInitiales().organisation);
      expect(restauré?.données.approbation.version).toBe('1.0');
      expect(restauré?.données.revue.fréquence).toBe('annuelle');
    });

    it('remplace les champs de mauvais type par les valeurs par défaut', () => {
      const restauré = restaureBrouillon(
        enveloppe({
          organisation: { nom: 12, secteurs: 'Énergie', réglementations: { rgpd: 'oui', nis2: 'inconnue', dora: 1 } },
          périmètre: 'texte',
          gouvernance: { dirigeant: { nom: null, engagements: 'x' }, rôles: 'x', pilotage: {} },
          revue: { fréquence: 'jamais' },
          approbation: { version: 2 },
        })
      );

      const initiales = créeDonnéesInitiales();
      expect(restauré?.données.organisation.nom).toBe('');
      expect(restauré?.données.organisation.secteurs).toEqual([]);
      expect(restauré?.données.organisation.réglementations).toEqual(initiales.organisation.réglementations);
      expect(restauré?.données.périmètre).toEqual(initiales.périmètre);
      expect(restauré?.données.gouvernance.dirigeant.nom).toBe('');
      expect(restauré?.données.gouvernance.dirigeant.engagements).toEqual(initiales.gouvernance.dirigeant.engagements);
      expect(restauré?.données.gouvernance.rôles.map((rôle) => rôle.intitulé)).toEqual(
        initiales.gouvernance.rôles.map((rôle) => rôle.intitulé)
      );
      expect(restauré?.données.revue.fréquence).toBe('annuelle');
      expect(restauré?.données.approbation.version).toBe('1.0');
    });

    it('ne reprend que les secteurs connus', () => {
      const restauré = restaureBrouillon(enveloppe({ organisation: { secteurs: ['Énergie', 'Inconnu', 3] } }));

      expect(restauré?.données.organisation.secteurs).toEqual(['Énergie']);
    });

    it.each([
      [0, 1],
      [6, 1],
      [2.5, 1],
      ['3', 1],
      [undefined, 1],
      [3, 3],
      [5, 5],
    ])("ramène l'étape %s à %s", (étape, attendue) => {
      expect(restaureBrouillon(enveloppe({}, étape))?.étape).toBe(attendue);
    });

    describe('des listes cochables', () => {
      it("reprend l'état coché, ajoute les nouveaux éléments par défaut et retire ceux qui n'existent plus", () => {
        const défauts = créeDonnéesInitiales().gouvernance.dirigeant.engagements;
        const restauré = restaureBrouillon(
          enveloppe({
            gouvernance: {
              dirigeant: {
                engagements: [
                  { texte: défauts[1].texte, coché: true, personnalisé: false },
                  { texte: 'Ancien engagement supprimé du référentiel', coché: true, personnalisé: false },
                ],
              },
            },
          })
        );

        const engagements = restauré?.données.gouvernance.dirigeant.engagements ?? [];
        expect(engagements.map((élément) => élément.texte)).toEqual(défauts.map((élément) => élément.texte));
        expect(engagements[1].coché).toBe(true);
        expect(engagements.filter((élément) => élément.coché)).toHaveLength(1);
      });

      it('conserve les éléments personnalisés, après les éléments par défaut', () => {
        const restauré = restaureBrouillon(
          enveloppe({
            objectifs: {
              objectifs: [
                { texte: 'Mon objectif', coché: true, personnalisé: true },
                { texte: '', coché: true, personnalisé: true },
                { coché: true, personnalisé: true },
              ],
            },
          })
        );

        const objectifs = restauré?.données.objectifs.objectifs ?? [];
        expect(objectifs.at(-1)).toEqual({ texte: 'Mon objectif', coché: true, personnalisé: true });
        expect(objectifs.filter((élément) => élément.personnalisé)).toHaveLength(1);
      });
    });

    describe('des politiques', () => {
      const [première, seconde] = politiquesSécurité;

      it('reprend les règles retenues et les précisions', () => {
        const règlesRetenues = première.règles.map((_, index) => index !== 0);
        const restauré = restaureBrouillon(
          enveloppe({ objectifs: { politiques: { [première.id]: { règlesRetenues, précisions: 'Détail' } } } })
        );

        expect(restauré?.données.objectifs.politiques[première.id]).toEqual({ règlesRetenues, précisions: 'Détail' });
      });

      it('revient aux règles par défaut si la longueur ne correspond plus au référentiel', () => {
        const restauré = restaureBrouillon(
          enveloppe({ objectifs: { politiques: { [seconde.id]: { règlesRetenues: [false], précisions: 'Garde' } } } })
        );

        const politique = restauré?.données.objectifs.politiques[seconde.id];
        expect(politique?.règlesRetenues).toEqual(seconde.règles.map(() => true));
        expect(politique?.précisions).toBe('Garde');
      });

      it('ignore les politiques inconnues', () => {
        const restauré = restaureBrouillon(
          enveloppe({ objectifs: { politiques: { inconnue: { règlesRetenues: [true], précisions: '' } } } })
        );

        expect(Object.keys(restauré?.données.objectifs.politiques ?? {})).toEqual(
          politiquesSécurité.map(({ id }) => id)
        );
      });
    });

    describe('des rôles, documents et politiques personnalisées', () => {
      it('valide chaque élément et régénère un identifiant manquant', () => {
        const restauré = restaureBrouillon(
          enveloppe({
            gouvernance: {
              rôles: [
                { id: 'r1', intitulé: 'RSSI', titulaire: 'Jeanne', nature: 'externe', responsabilités: 'x' },
                { intitulé: 'DPO', nature: 'inconnue' },
                'pas un objet',
              ],
            },
            exigences: { documents: [{ intitulé: 'Charte', statut: 'invalide', référence: 3 }] },
            objectifs: { politiquesPersonnalisées: [{ id: 5, intitulé: 'Télétravail', règles: 'Règle' }] },
          })
        );

        const rôles = restauré?.données.gouvernance.rôles ?? [];
        expect(rôles).toHaveLength(2);
        expect(rôles[0]).toEqual({
          id: 'r1',
          intitulé: 'RSSI',
          titulaire: 'Jeanne',
          nature: 'externe',
          responsabilités: 'x',
        });
        expect(rôles[1].id).toMatch(/\S/);
        expect(rôles[1]).toMatchObject({ intitulé: 'DPO', titulaire: '', nature: 'interne' });
        expect(restauré?.données.exigences.documents).toEqual([
          { id: expect.any(String), intitulé: 'Charte', statut: '', référence: '', lien: '' },
        ]);
        expect(restauré?.données.objectifs.politiquesPersonnalisées[0]).toMatchObject({
          intitulé: 'Télétravail',
          règles: 'Règle',
        });
        expect(restauré?.données.objectifs.politiquesPersonnalisées[0].id).toMatch(/\S/);
      });

      it('respecte une liste vide enregistrée (rôles et documents supprimés par la personne)', () => {
        const restauré = restaureBrouillon(enveloppe({ gouvernance: { rôles: [] }, exigences: { documents: [] } }));

        expect(restauré?.données.gouvernance.rôles).toEqual([]);
        expect(restauré?.données.exigences.documents).toEqual([]);
      });
    });
  });

  describe("dans l'état du formulaire", () => {
    it('restaure les données et l’étape', () => {
      const état = new EtatPssi();
      const données = créeDonnéesInitiales();
      données.organisation.nom = 'Mairie de Lyon';

      état.restaure({ données, étape: 3 });

      expect(état.données.organisation.nom).toBe('Mairie de Lyon');
      expect(état.étape).toBe(3);
    });

    it('se réinitialise à l’étape 1 avec les données initiales', () => {
      const état = new EtatPssi();
      état.données.organisation.nom = 'Mairie de Lyon';
      état.vaÀLÉtape(4);

      état.réinitialise();

      expect(état.données.organisation.nom).toBe('');
      expect(état.étape).toBe(1);
    });
  });
});
