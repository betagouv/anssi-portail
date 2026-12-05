import { comptes } from '#server/application/comptes/comptes';
import {
  configurationDeTestDuServeur,
  fauxAdaptateurJWT,
  fauxAdaptateurProfilAnssi,
  fauxAdaptateurRechercheEntreprise,
} from '#tests/support/fauxObjets';
import jsonwebtoken from 'jsonwebtoken';
import { beforeEach, describe, expect, it } from 'vitest';

import { AdaptateurJWT } from '@infra/adaptateurJWT.js';
import { AdaptateurProfilAnssi } from '@infra/adaptateurProfilAnssi.js';
import { AdaptateurRechercheEntreprise } from '@infra/adaptateurRechercheEntreprise.js';

const { JsonWebTokenError } = jsonwebtoken;

describe('Les informations de création de compte', () => {
  let service: ReturnType<typeof comptes>;
  let adaptateurJWT: AdaptateurJWT;
  let adaptateurRechercheEntreprise: AdaptateurRechercheEntreprise;
  let adaptateurProfilAnssi: AdaptateurProfilAnssi;

  beforeEach(() => {
    adaptateurJWT = fauxAdaptateurJWT;
    adaptateurRechercheEntreprise = fauxAdaptateurRechercheEntreprise;
    adaptateurProfilAnssi = fauxAdaptateurProfilAnssi;

    service = comptes({
      ...configurationDeTestDuServeur,
      adaptateurJWT,
      adaptateurRechercheEntreprise,
      adaptateurProfilAnssi,
    });
  });

  it('ignore un token invalide', async () => {
    adaptateurJWT.decode = () => {
      throw new JsonWebTokenError('Token manquant');
    };
    const informations = await service.informationsCréation('unMauvaisToken');

    expect(informations).toBeUndefined();
  });

  it('renvoie les informations utilisateur si le token est valide', async () => {
    let tokenRecu;
    adaptateurJWT.decode = (token: string) => {
      tokenRecu = token;
      return {
        prenom: 'Jeanne',
        nom: 'Dupont',
      };
    };
    const informations = await service.informationsCréation('unBonToken');
    expect(informations).toEqual({
      prenom: 'Jeanne',
      nom: 'Dupont',
    });
    expect(tokenRecu).toBe('unBonToken');
  });

  describe("lorsque l'utilisateur n'est pas connu de MPA", () => {
    it("complète les informations de l'organisation si le siret est présent dans le token", async () => {
      adaptateurJWT.decode = () => ({
        siret: '1234',
      });
      adaptateurProfilAnssi.recupere = async () => undefined;
      adaptateurRechercheEntreprise.rechercheOrganisation = async (terme: string) => ({
        siret: terme,
        departement: '75',
        nom: 'MonOrganisation',
        codeTrancheEffectif: '01',
        codeRegion: 'FR-ARA',
        codeSecteur: 'D',
        estAssociation: false,
        estCollectivite: false,
        codeActivite: '62.01Z',
      });

      const informations = await service.informationsCréation('unBonToken');
      expect(informations?.organisation).toEqual({
        siret: '1234',
        departement: '75',
        nom: 'MonOrganisation',
      });
    });
    it("ne complète pas les informations de l'organisation si le siret n'est pas présent dans le token", async () => {
      adaptateurJWT.decode = () => ({
        email: 'jeanne.dujardin@mail.com',
      });
      adaptateurProfilAnssi.recupere = async () => undefined;
      let rechercheEntrepriseAppelee = false;
      adaptateurRechercheEntreprise.rechercheOrganisation = async () => {
        rechercheEntrepriseAppelee = true;
      };

      const informations = await service.informationsCréation('unBonToken');

      expect(rechercheEntrepriseAppelee).toBe(false);
      expect(informations?.organisation).toBeUndefined();
    });
  });

  describe("lorsque l'utilisateur est connu de MPA", () => {
    it('complète les informations du profil avec les infos de MPA', async () => {
      adaptateurJWT.decode = () => ({
        email: 'jeanne.dujardin@mail.com',
      });
      adaptateurProfilAnssi.recupere = async (email) => {
        if (email !== 'jeanne.dujardin@mail.com') {
          return undefined;
        }
        return {
          domainesSpecialite: ['RSSI'],
          nom: 'Dujardin',
          prenom: 'Jeanne',
          organisation: { siret: '1234', nom: 'MonOrga', departement: '75' },
          telephone: '0102030405',
          email,
        };
      };

      const informations = await service.informationsCréation('unBonToken');

      expect(informations?.nom).toBe('Dujardin');
      expect(informations?.prenom).toBe('Jeanne');
      expect(informations?.telephone).toBe('0102030405');
      expect(informations?.organisation?.siret).toBe('1234');
      expect(informations?.organisation?.departement).toBe('75');
      expect(informations?.organisation?.nom).toBe('MonOrga');
      expect(informations?.domainesSpecialite).toEqual(['RSSI']);
    });

    it("ne complète pas les informations de l'organisation car elles sont déjà dispos dans le profil MPA", async () => {
      adaptateurJWT.decode = () => ({
        email: 'jeanne.dujardin@mail.com',
        siret: '1234',
      });
      adaptateurProfilAnssi.recupere = async (email) => ({
        domainesSpecialite: ['RSSI'],
        nom: 'Dujardin',
        prenom: 'Jeanne',
        organisation: { siret: '1234', nom: 'MonOrga', departement: '75' },
        telephone: '0102030405',
        email,
      });
      let rechercheEntrepriseAppelee = false;
      adaptateurRechercheEntreprise.rechercheOrganisations = async (_terme: string) => {
        rechercheEntrepriseAppelee = true;
        return [];
      };

      const informations = await service.informationsCréation('unBonToken');

      expect(rechercheEntrepriseAppelee).toBe(false);
      expect(informations?.organisation?.siret).toBe('1234');
      expect(informations?.organisation?.departement).toBe('75');
      expect(informations?.organisation?.nom).toBe('MonOrga');
    });
  });
});
