import { describe, expect, it } from 'vitest';

import { aucunFiltre, nombreDeFiltres, régionDeLaCarte, résuméDesFiltres, résuméDesTypes } from '@observatoire/filtres';

const référentiels = {
  régions: [{ codeIso: 'FR-IDF', nom: 'Île-de-France' }],
  départements: [
    { code: '75', nom: 'Paris', codeRegion: 'FR-IDF' },
    { code: '92', nom: 'Hauts-de-Seine', codeRegion: 'FR-IDF' },
    { code: '35', nom: 'Ille-et-Vilaine', codeRegion: 'FR-BRE' },
    { code: '2A', nom: 'Corse-du-Sud', codeRegion: 'FR-20R' },
    { code: '971', nom: 'Guadeloupe', codeRegion: 'FR-971' },
  ],
  secteurs: [{ code: 'C', libelle: 'Industrie manufacturière' }],
};

describe('Les filtres de l’observatoire', () => {
  describe('concernant le nombre de filtres actifs', () => {
    it('est nul sans filtre', () => {
      expect(nombreDeFiltres(aucunFiltre())).toBe(0);
    });

    it('compte une fois le territoire, une fois le secteur, et chaque type d’organisation', () => {
      expect(
        nombreDeFiltres({
          region: 'FR-IDF',
          departement: '75',
          secteurActivite: 'C',
          typesOrganisation: ['TPE', 'PME'],
        })
      ).toBe(4);
    });
  });

  describe('concernant le résumé des types d’organisation', () => {
    it('indique que tous les types sont pris en compte sans sélection', () => {
      expect(résuméDesTypes([])).toBe('Aucune sélection = tous les types.');
    });

    it('accorde le nombre de types sélectionnés', () => {
      expect(résuméDesTypes(['TPE'])).toBe('1 type sélectionné sur 6.');
      expect(résuméDesTypes(['TPE', 'PME'])).toBe('2 types sélectionnés sur 6.');
    });
  });

  describe('concernant le résumé « Vous consultez »', () => {
    it('décrit l’absence de filtre', () => {
      expect(résuméDesFiltres(aucunFiltre(), référentiels)).toBe(
        'France entière · tous secteurs · tous types d’organisation'
      );
    });

    it('décrit la région filtrée', () => {
      expect(résuméDesFiltres({ region: 'FR-IDF', typesOrganisation: [] }, référentiels)).toBe(
        'Île-de-France · tous secteurs · tous types d’organisation'
      );
    });

    it('privilégie le département à la région, et liste les types dans leur ordre d’affichage', () => {
      expect(
        résuméDesFiltres(
          { region: 'FR-IDF', departement: '75', secteurActivite: 'C', typesOrganisation: ['GE', 'TPE'] },
          référentiels
        )
      ).toBe('Paris (75) · Industrie manufacturière · TPE, Grand groupe');
    });
  });

  describe('concernant la région affichée sur la carte', () => {
    it('est absente sans filtre de territoire : la carte montre la France entière', () => {
      expect(régionDeLaCarte(aucunFiltre(), référentiels.départements)).toBeUndefined();
    });

    it('est la région filtrée, au format attendu par DSFR Chart', () => {
      expect(régionDeLaCarte({ region: 'FR-IDF', typesOrganisation: [] }, référentiels.départements)).toBe('IDF');
      expect(régionDeLaCarte({ region: 'FR-20R', typesOrganisation: [] }, référentiels.départements)).toBe('20R');
      expect(régionDeLaCarte({ region: 'FR-971', typesOrganisation: [] }, référentiels.départements)).toBe('971');
    });

    it('est la région du département filtré', () => {
      expect(régionDeLaCarte({ departement: '35', typesOrganisation: [] }, référentiels.départements)).toBe('BRE');
    });

    it('est absente pour une collectivité d’outre-mer, que DSFR Chart ne sait pas afficher', () => {
      expect(régionDeLaCarte({ region: 'FR-NC', typesOrganisation: [] }, référentiels.départements)).toBeUndefined();
    });
  });
});
