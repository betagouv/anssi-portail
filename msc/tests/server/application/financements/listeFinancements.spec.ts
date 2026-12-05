import { listeFinancements } from '#server/application/financements/listeFinancements';
import { configurationDeTestDuServeur, fauxAdaptateurRechercheEntreprise } from '#tests/support/fauxObjets';
import { financementCyberPME, jeanneDupont } from '#tests/support/objetsPretsALEmploi';
import { EntrepotFinancementMemoire } from '#tests/support/persistance/entrepotFinancementMemoire';
import { beforeEach, describe, expect, it } from 'vitest';

import { AdaptateurRechercheEntreprise } from '@infra/adaptateurRechercheEntreprise.js';

describe('Les financements éligibles', () => {
  let liste: ReturnType<typeof listeFinancements>;
  let entrepotFinancement: EntrepotFinancementMemoire;
  let adaptateurRechercheEntreprise: AdaptateurRechercheEntreprise;

  beforeEach(async () => {
    adaptateurRechercheEntreprise = {
      ...fauxAdaptateurRechercheEntreprise,
    };
    entrepotFinancement = new EntrepotFinancementMemoire();

    liste = listeFinancements({
      ...configurationDeTestDuServeur,
      adaptateurRechercheEntreprise,
      entrepotFinancement,
    });
  });

  it('renvoie une liste de financements', async () => {
    await entrepotFinancement.ajoute(financementCyberPME);

    const financements = await liste();

    expect(financements).toEqual([
      {
        id: 1,
        nom: 'Cyber PME',
        financeur: 'BPI France',
        typesDeFinancement: ['Formation'],
        entitésÉligibles: ['PME', 'ETI'],
        périmètresGéographiques: ['France'],
        régions: ['FRANCE'],
      },
    ]);
  });

  it("propage l’erreur si l'entrepot renvoie une erreur", async () => {
    entrepotFinancement.tous = () => {
      throw new Error('Erreur technique');
    };
    await expect(liste()).rejects.toThrow();
  });
  describe('pour un utilisateur connecté', () => {
    const listeDeFinancementsAttendus = [
      {
        id: 1,
        nom: 'Cyber PME',
        financeur: 'BPI France',
        typesDeFinancement: ['Formation'],
        entitésÉligibles: ['PME', 'ETI'],
        périmètresGéographiques: ['France'],
        régions: ['FRANCE'],
      },
    ];
    const resultatRechercheEntreprise = {
      departement: 'Nord',
      nom: 'Friterie',
      siret: '13000766900018',
      codeTrancheEffectif: '21',
      codeSecteur: 'U',
      codeRegion: 'FR-HDF',
      estAssociation: false,
      estCollectivite: false,
      codeActivite: '62.01Z',
    };
    beforeEach(async () => {
      await entrepotFinancement.ajoute(financementCyberPME);
    });

    it("renvoie une liste de financements préfiltrés sur la région de l'organisation de l'utilisateur", async () => {
      adaptateurRechercheEntreprise.rechercheOrganisation = async () => resultatRechercheEntreprise;

      await entrepotFinancement.ajoute({
        ...financementCyberPME,
        id: 2,
        régions: ['FR-IDF'],
      });

      const financements = await liste(jeanneDupont);

      expect(financements).toEqual(listeDeFinancementsAttendus);
    });

    it('renvoie une liste de financements concernant les TPE uniquement', async () => {
      adaptateurRechercheEntreprise.rechercheOrganisation = async () => ({
        ...resultatRechercheEntreprise,
        codeTrancheEffectif: '11',
      });

      await entrepotFinancement.ajoute({
        ...financementCyberPME,
        id: 2,
        entitésÉligibles: ['TPE'],
      });

      const financements = await liste(jeanneDupont);

      expect(financements).toEqual([
        {
          id: 2,
          nom: 'Cyber PME',
          financeur: 'BPI France',
          typesDeFinancement: ['Formation'],
          entitésÉligibles: ['TPE'],
          périmètresGéographiques: ['France'],
          régions: ['FRANCE'],
        },
      ]);
    });

    it('renvoie une liste de financements concernant les PME uniquement', async () => {
      adaptateurRechercheEntreprise.rechercheOrganisation = async () => ({
        ...resultatRechercheEntreprise,
        codeTrancheEffectif: '12',
      });

      await entrepotFinancement.ajoute({
        ...financementCyberPME,
        id: 2,
        entitésÉligibles: ['TPE'],
      });

      const financements = await liste(jeanneDupont);

      expect(financements).toEqual(listeDeFinancementsAttendus);
    });

    it('renvoie une liste de financements concernant les ETI uniquement', async () => {
      adaptateurRechercheEntreprise.rechercheOrganisation = async () => ({
        ...resultatRechercheEntreprise,
        codeTrancheEffectif: '32',
      });

      await entrepotFinancement.ajoute({
        ...financementCyberPME,
        id: 2,
        entitésÉligibles: ['TPE'],
      });

      const financements = await liste(jeanneDupont);

      expect(financements).toEqual(listeDeFinancementsAttendus);
    });

    it('renvoie une liste de financements concernant les Entreprises uniquement', async () => {
      adaptateurRechercheEntreprise.rechercheOrganisation = async () => ({
        ...resultatRechercheEntreprise,
        codeTrancheEffectif: '52',
      });
      await entrepotFinancement.ajoute({
        ...financementCyberPME,
        id: 2,
        entitésÉligibles: ['Entreprises'],
      });

      const financements = await liste(jeanneDupont);

      expect(financements).toEqual([
        {
          id: 2,
          nom: 'Cyber PME',
          financeur: 'BPI France',
          typesDeFinancement: ['Formation'],
          entitésÉligibles: ['Entreprises'],
          périmètresGéographiques: ['France'],
          régions: ['FRANCE'],
        },
      ]);
    });

    it('renvoie une liste de financements concernant les collectivités uniquement', async () => {
      adaptateurRechercheEntreprise.rechercheOrganisation = async () => ({
        ...resultatRechercheEntreprise,
        estCollectivite: true,
      });

      await entrepotFinancement.ajoute({
        ...financementCyberPME,
        id: 2,
        entitésÉligibles: ['Collectivités'],
      });

      const financements = await liste(jeanneDupont);

      expect(financements).toEqual([
        {
          id: 2,
          nom: 'Cyber PME',
          financeur: 'BPI France',
          typesDeFinancement: ['Formation'],
          entitésÉligibles: ['Collectivités'],
          périmètresGéographiques: ['France'],
          régions: ['FRANCE'],
        },
      ]);
    });

    it('renvoie une liste de financements concernant les associations uniquement', async () => {
      adaptateurRechercheEntreprise.rechercheOrganisation = async () => ({
        ...resultatRechercheEntreprise,
        estAssociation: true,
      });

      await entrepotFinancement.ajoute({
        ...financementCyberPME,
        id: 2,
        entitésÉligibles: ['Associations'],
      });

      const financements = await liste(jeanneDupont);

      expect(financements).toEqual([
        {
          id: 2,
          nom: 'Cyber PME',
          financeur: 'BPI France',
          typesDeFinancement: ['Formation'],
          entitésÉligibles: ['Associations'],
          périmètresGéographiques: ['France'],
          régions: ['FRANCE'],
        },
      ]);
    });
  });
});
