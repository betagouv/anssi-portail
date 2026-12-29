import { describe, expect, it } from 'vitest';

import { créeDonnéesInitiales } from '@generateur-pssi/etat/donneesInitiales';
import { EtatPssi } from '@generateur-pssi/etat/etatPssi.svelte';
import type { ÉlémentCochable } from '@generateur-pssi/etat/etatPssi.types';
import { politiquesSécurité } from '@generateur-pssi/referentiels/politiques';

describe("L'état du générateur de PSSI", () => {
  describe('à la création', () => {
    it('démarre à la première étape', () => {
      const état = new EtatPssi();

      expect(état.étape).toBe(1);
      expect(état.estPremièreÉtape).toBe(true);
      expect(état.estDernièreÉtape).toBe(false);
    });

    it('applique les valeurs par défaut du prototype', () => {
      const { données } = new EtatPssi();

      expect(données.organisation.réglementations).toEqual({
        rgpd: true,
        nis2: '',
        dora: false,
        hds: false,
        référentielsÉtat: false,
        autre: '',
      });
      expect(données.gouvernance.rôles.map(({ intitulé }) => intitulé)).toEqual([
        'Référent SSI (ou RSSI)',
        'Responsable informatique',
        "Prestataire d'infogérance",
        'Référents métiers',
        'Collaborateurs',
      ]);
      expect(données.gouvernance.dirigeant.engagements).toHaveLength(4);
      expect(données.gouvernance.dirigeant.engagements.every(({ coché }) => !coché)).toBe(true);
      expect(données.objectifs.objectifs).toHaveLength(8);
      expect(données.objectifs.objectifs.every(({ coché }) => !coché)).toBe(true);
      expect(données.exigences.documents).toHaveLength(3);
      expect(données.revue.fréquence).toBe('annuelle');
      expect(données.approbation.version).toBe('1.0');
    });

    it('retient toutes les règles de chaque politique de sécurité', () => {
      const { données } = new EtatPssi();

      expect(Object.keys(données.objectifs.politiques)).toHaveLength(politiquesSécurité.length);
      politiquesSécurité.forEach(({ id, règles }) => {
        expect(données.objectifs.politiques[id].règlesRetenues).toEqual(règles.map(() => true));
      });
    });

    it('coche par défaut les trois premiers déclencheurs de révision', () => {
      const { données } = new EtatPssi();

      expect(données.revue.événements.map(({ coché }) => coché)).toEqual([true, true, true, false]);
    });

    it('ne partage aucune référence entre deux états', () => {
      const premier = new EtatPssi();
      const second = new EtatPssi();

      premier.données.gouvernance.rôles[0].titulaire = 'Alice';
      premier.données.objectifs.objectifs[0].coché = true;

      expect(second.données.gouvernance.rôles[0].titulaire).toBe('');
      expect(second.données.objectifs.objectifs[0].coché).toBe(false);
    });

    it('ne contient que des valeurs sérialisables en JSON', () => {
      const données = créeDonnéesInitiales();

      expect(JSON.parse(JSON.stringify(données))).toEqual(données);
    });
  });

  describe('pour la navigation', () => {
    it('avance puis recule entre les étapes', () => {
      const état = new EtatPssi();

      état.étapeSuivante();
      état.étapeSuivante();
      expect(état.étape).toBe(3);

      état.étapePrécédente();
      expect(état.étape).toBe(2);
    });

    it('reste dans les bornes de 1 à 5', () => {
      const état = new EtatPssi();

      état.étapePrécédente();
      expect(état.étape).toBe(1);

      état.vaÀLÉtape(42);
      expect(état.étape).toBe(5);
      expect(état.estDernièreÉtape).toBe(true);

      état.étapeSuivante();
      expect(état.étape).toBe(5);
    });
  });

  describe('pour les rôles', () => {
    it('ajoute un rôle vide, interne, avec un identifiant propre, et retourne son index', () => {
      const état = new EtatPssi();

      const index = état.ajouteRôle();

      expect(index).toBe(5);
      expect(état.données.gouvernance.rôles[index]).toMatchObject({
        intitulé: '',
        titulaire: '',
        nature: 'interne',
        responsabilités: '',
      });
      const identifiants = état.données.gouvernance.rôles.map(({ id }) => id);
      expect(new Set(identifiants).size).toBe(identifiants.length);
    });

    it('retire un rôle', () => {
      const état = new EtatPssi();

      état.retireRôle(0);

      expect(état.données.gouvernance.rôles).toHaveLength(4);
      expect(état.données.gouvernance.rôles[0].intitulé).toBe('Responsable informatique');
    });

    it('garde le dirigeant exécutif hors de la liste des rôles supprimables', () => {
      const { données } = new EtatPssi();

      expect(données.gouvernance.rôles.some(({ intitulé }) => intitulé === 'Dirigeant exécutif')).toBe(false);
    });
  });

  describe('pour les listes de cases à cocher', () => {
    const liste = (): ÉlémentCochable[] => [{ texte: 'Fixe', coché: false, personnalisé: false }];

    it('ajoute un élément personnalisé coché, sans espaces autour du texte', () => {
      const éléments = liste();

      const ajouté = EtatPssi.ajouteÉlément(éléments, '  Mon objectif  ');

      expect(ajouté).toBe(true);
      expect(éléments[1]).toEqual({ texte: 'Mon objectif', coché: true, personnalisé: true });
    });

    it('ignore un texte vide ou composé uniquement d’espaces', () => {
      const éléments = liste();

      expect(EtatPssi.ajouteÉlément(éléments, '   ')).toBe(false);
      expect(éléments).toHaveLength(1);
    });

    it('retire un élément personnalisé', () => {
      const éléments = liste();
      EtatPssi.ajouteÉlément(éléments, 'Mon objectif');

      EtatPssi.retireÉlément(éléments, 1);

      expect(éléments).toHaveLength(1);
    });

    it('ne retire jamais un élément proposé par défaut', () => {
      const éléments = liste();

      EtatPssi.retireÉlément(éléments, 0);

      expect(éléments).toHaveLength(1);
    });
  });

  describe('pour les politiques personnalisées', () => {
    it('ajoute une politique avec son intitulé et retourne son index', () => {
      const état = new EtatPssi();

      const index = état.ajoutePolitiquePersonnalisée(' Chiffrement des postes ');

      expect(index).toBe(0);
      expect(état.données.objectifs.politiquesPersonnalisées[0]).toMatchObject({
        intitulé: 'Chiffrement des postes',
        règles: '',
      });
    });

    it('refuse un intitulé vide', () => {
      const état = new EtatPssi();

      expect(état.ajoutePolitiquePersonnalisée('  ')).toBeUndefined();
      expect(état.données.objectifs.politiquesPersonnalisées).toHaveLength(0);
    });

    it('retire une politique', () => {
      const état = new EtatPssi();
      état.ajoutePolitiquePersonnalisée('Une');
      état.ajoutePolitiquePersonnalisée('Deux');

      état.retirePolitiquePersonnalisée(0);

      expect(état.données.objectifs.politiquesPersonnalisées.map(({ intitulé }) => intitulé)).toEqual(['Deux']);
    });
  });

  describe('pour les documents associés', () => {
    it('ajoute un document « À rédiger »', () => {
      const état = new EtatPssi();

      const index = état.ajouteDocument("Plan de continuité d'activité");

      expect(index).toBe(3);
      expect(état.données.exigences.documents[3]).toMatchObject({
        intitulé: "Plan de continuité d'activité",
        statut: 'a-rediger',
        référence: '',
        lien: '',
      });
    });

    it('refuse un intitulé vide', () => {
      const état = new EtatPssi();

      expect(état.ajouteDocument('')).toBeUndefined();
      expect(état.données.exigences.documents).toHaveLength(3);
    });

    it('retire un document', () => {
      const état = new EtatPssi();

      état.retireDocument(1);

      expect(état.données.exigences.documents).toHaveLength(2);
    });
  });
});
