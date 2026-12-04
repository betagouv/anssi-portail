import { describe, expect, it } from 'vitest';

import {
  aucunFiltre,
  nombreDeFiltres,
  résuméDesFiltres,
  résuméDesTypes,
} from '../../../src/routes/observatoire/filtres';

const référentiels = {
  régions: [{ codeIso: 'FR-IDF', nom: 'Île-de-France' }],
  départements: [{ code: '75', nom: 'Paris', codeRegion: 'FR-IDF' }],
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
      expect(résuméDesTypes(['TPE'])).toBe('1 type sélectionné sur 7.');
      expect(résuméDesTypes(['TPE', 'PME'])).toBe('2 types sélectionnés sur 7.');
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
});
