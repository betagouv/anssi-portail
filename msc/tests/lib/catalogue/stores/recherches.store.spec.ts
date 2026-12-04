import { get } from 'svelte/store';
import { beforeEach, describe, expect, it } from 'vitest';

import { BesoinCyber, DroitAcces, Source, Typologie } from '$lib/catalogue/Catalogue.types';
import { CollectionGuide, Langue } from '$lib/catalogue/Guide.types';
import { rechercheParCollection } from '$lib/catalogue/stores/guides/rechercheParCollection.store';
import { rechercheParLangue } from '$lib/catalogue/stores/guides/rechercheParLangue.store';
import { rechercheParBesoin } from '$lib/catalogue/stores/rechercheParBesoin.store';
import { rechercheParDroitAcces } from '$lib/catalogue/stores/rechercheParDroitAcces.store';
import { rechercheParSource } from '$lib/catalogue/stores/rechercheParSource.store';
import { rechercheParTypologie } from '$lib/catalogue/stores/rechercheParTypologie.store';
import { recherches } from '$lib/catalogue/stores/recherches.store';
import { rechercheTextuelle } from '$lib/catalogue/stores/rechercheTextuelle.store';

describe('Le store des recherches', () => {
  beforeEach(() => {
    rechercheParDroitAcces.set([]);
    rechercheParBesoin.set(null);
    rechercheParTypologie.set([]);
    rechercheParSource.set([]);
    rechercheParLangue.set([]);
    rechercheParCollection.set([]);
    rechercheTextuelle.set('');
  });

  describe("indique qu'un filtre est actif lorsque ", () => {
    it('la recherche par besoin est active', () => {
      rechercheParBesoin.set(BesoinCyber.REAGIR);

      const { filtreActif } = get(recherches);

      expect(filtreActif).toBe(true);
    });

    it("la recherche par droit d'acces est active", () => {
      rechercheParDroitAcces.set([DroitAcces.ACCES_LIBRE]);

      const { filtreActif } = get(recherches);

      expect(filtreActif).toBe(true);
    });

    it('la recherche par typologie est active', () => {
      rechercheParTypologie.set([Typologie.SERVICE]);

      const { filtreActif } = get(recherches);

      expect(filtreActif).toBe(true);
    });

    it('la recherche par source est active', () => {
      rechercheParSource.set([Source.INNOVATION_ANSSI]);

      const { filtreActif } = get(recherches);

      expect(filtreActif).toBe(true);
    });

    it('la recherche par langue est active', () => {
      rechercheParLangue.set([Langue.FR]);

      const { filtreActif } = get(recherches);

      expect(filtreActif).toBe(true);
    });

    it('la recherche par collection est active', () => {
      rechercheParCollection.set([CollectionGuide.CRISE_CYBER]);

      const { filtreActif } = get(recherches);

      expect(filtreActif).toBe(true);
    });

    it('la recherche textuelle est active', () => {
      rechercheTextuelle.set('bonjour');

      const { filtreActif } = get(recherches);

      expect(filtreActif).toBe(true);
    });
  });

  it("indique lorsqu'aucun filtre n'est actif", () => {
    const { filtreActif } = get(recherches);

    expect(filtreActif).toBe(false);
  });
});
