import { get } from 'svelte/store';
import { beforeEach, describe, expect, it } from 'vitest';

import { BesoinCyber, DroitAcces, Source, Typologie } from '@catalogue/Catalogue.types';
import { catalogueStore } from '@catalogue/stores/catalogue.store';
import { catalogueFiltre } from '@catalogue/stores/catalogueFiltre.store';
import { listeItemsFavoris } from '@catalogue/stores/itemsCatalogueEnFavori';
import { rechercheParBesoin } from '@catalogue/stores/rechercheParBesoin.store';
import { rechercheParDroitAcces } from '@catalogue/stores/rechercheParDroitAcces.store';
import { rechercheParSource } from '@catalogue/stores/rechercheParSource.store';
import { rechercheParTypologie } from '@catalogue/stores/rechercheParTypologie.store';
import { rechercheTextuelle } from '@catalogue/stores/rechercheTextuelle.store';

import { demainSpecialisteCyber, kitCyber, livretEnJeux, mss } from './objetsExemples';

describe('Le store du catalogue filtré', () => {
  beforeEach(() => {
    rechercheParBesoin.reinitialise();
    rechercheParDroitAcces.set([]);
    rechercheParTypologie.set([]);
    rechercheParSource.set([]);
    rechercheTextuelle.reinitialise();
  });

  describe("sur application d'un filtre de besoin", () => {
    it('applique un ordre éditorial différent pour chaque besoin, y compris Tous', () => {
      const service = mss();
      const autre = demainSpecialisteCyber();
      const sansBesoin = livretEnJeux();
      catalogueStore.initialise([autre, service, sansBesoin], {
        SECURISER: [service.id, autre.id],
        ETRE_SENSIBILISE: [],
        SE_FORMER: [],
        REAGIR: [],
      });

      expect(get(catalogueFiltre).resultats).toEqual([autre, service, sansBesoin]);
      rechercheParBesoin.set(BesoinCyber.SECURISER);
      expect(get(catalogueFiltre).resultats).toEqual([service, autre]);
      rechercheParDroitAcces.set([DroitAcces.ACCES_LIBRE]);
      expect(get(catalogueFiltre).resultats).toEqual([autre]);
      rechercheParDroitAcces.set([]);
      rechercheParBesoin.reinitialise();
      expect(get(catalogueFiltre).resultats).toEqual([autre, service, sansBesoin]);
      expect(listeItemsFavoris([service.id, autre.id], get(catalogueStore).items, [])).toEqual([autre, service]);
    });

    it('conserve uniquement les items correspondants', () => {
      catalogueStore.initialise([mss(), demainSpecialisteCyber()], {
        SECURISER: [mss().id],
        SE_FORMER: [demainSpecialisteCyber().id],
        ETRE_SENSIBILISE: [],
        REAGIR: [],
      });
      rechercheParBesoin.set(BesoinCyber.SECURISER);

      const { resultats } = get(catalogueFiltre);

      expect(resultats.length).toBe(1);
      expect(resultats[0].nom).toBe('mss');
    });

    it('conserve tous les items dans leur ordre initial sans besoin sélectionné', () => {
      const tous = [mss(), demainSpecialisteCyber()];
      catalogueStore.initialise(tous);

      const { resultats } = get(catalogueFiltre);

      expect(resultats).toEqual(tous);
    });
  });

  describe("sur application d'un filtre d'accessibilité", () => {
    it('conserve uniquement les items correspondants', () => {
      catalogueStore.initialise([mss(), demainSpecialisteCyber()]);
      rechercheParDroitAcces.set([DroitAcces.ACCES_LIBRE]);

      const { resultats } = get(catalogueFiltre);

      expect(resultats.length).toBe(1);
      expect(resultats[0].nom).toBe('DemainSpécialisteCyber');
    });

    it("conserve tous les items en cas d'absence de droits d'acces", () => {
      catalogueStore.initialise([mss(), demainSpecialisteCyber()]);
      rechercheParDroitAcces.set([]);

      const { resultats } = get(catalogueFiltre);

      expect(resultats.length).toBe(2);
    });
  });

  describe("sur application d'un filtre de typologie", () => {
    it('peut conserver uniquement les services', () => {
      catalogueStore.initialise([mss(), livretEnJeux()]);
      rechercheParTypologie.set([Typologie.SERVICE]);

      const { resultats } = get(catalogueFiltre);

      expect(resultats.length).toBe(1);
      expect(resultats[0].nom).toBe('mss');
    });

    it('conserve tous les items quand aucun filtre actif', () => {
      catalogueStore.initialise([mss(), livretEnJeux()]);
      rechercheParTypologie.set([]);

      const { resultats } = get(catalogueFiltre);

      expect(resultats.length).toBe(2);
    });
  });

  describe("sur application d'un filtre de source", () => {
    // d'autres tests plus spécifiques sont dans rechercheParSource.store.spec
    it('conserve uniquement les items correspondants', () => {
      catalogueStore.initialise([mss(), kitCyber()]);
      rechercheParSource.set([Source.PARTENAIRES]);

      const { resultats } = get(catalogueFiltre);

      expect(resultats.length).toBe(1);
      expect(resultats[0].nom).toBe('KIT CYBER');
    });

    it("conserve tous les items en cas d'absence de source", () => {
      catalogueStore.initialise([mss(), demainSpecialisteCyber()]);
      rechercheParSource.set([]);

      const { resultats } = get(catalogueFiltre);

      expect(resultats.length).toBe(2);
    });
  });

  describe('sur recherche textuelle', () => {
    it.each(['Demain\u200BSpécialiste\u200BCyber', 'Demain&ZeroWidthSpace;Spécialiste&ZeroWidthSpace;Cyber'])(
      'retrouve le nom complet malgré les espaces sans chasse : %s',
      (nom) => {
        const service = { ...demainSpecialisteCyber(), nom };
        catalogueStore.initialise([mss(), service]);
        rechercheTextuelle.set('DemainSpécialisteCyber');

        const { resultats } = get(catalogueFiltre);

        expect(resultats).toEqual([service]);
      }
    );

    it("filtre sur le nom de l'item", () => {
      catalogueStore.initialise([mss(), demainSpecialisteCyber()]);
      rechercheTextuelle.set('mss');

      const { resultats } = get(catalogueFiltre);

      expect(resultats.length).toBe(1);
      expect(resultats[0].nom).toBe('mss');
    });

    it('le filtre sur le nom peut être partiel', () => {
      catalogueStore.initialise([mss(), demainSpecialisteCyber()]);
      rechercheTextuelle.set('Demain');

      const { resultats } = get(catalogueFiltre);

      expect(resultats.length).toBe(1);
      expect(resultats[0].nom).toBe('DemainSpécialisteCyber');
    });

    it('le filtre est insensible à la casse', () => {
      catalogueStore.initialise([mss(), demainSpecialisteCyber()]);
      rechercheTextuelle.set('dEMAIN');

      const { resultats } = get(catalogueFiltre);

      expect(resultats.length).toBe(1);
      expect(resultats[0].nom).toBe('DemainSpécialisteCyber');
    });

    it('filtre sur la description', () => {
      catalogueStore.initialise([mss(), demainSpecialisteCyber()]);
      rechercheTextuelle.set('sécuriser');

      const { resultats } = get(catalogueFiltre);

      expect(resultats.length).toBe(1);
      expect(resultats[0].nom).toBe('mss');
    });
  });
});
