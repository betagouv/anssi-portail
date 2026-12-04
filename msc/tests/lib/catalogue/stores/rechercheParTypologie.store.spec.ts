import { get } from 'svelte/store';
import { describe, expect, it } from 'vitest';

import { Typologie } from '$lib/catalogue/Catalogue.types';
import { rechercheParTypologie } from '$lib/catalogue/stores/rechercheParTypologie.store';

describe('La recherche par typologie', () => {
  it('est vide quand on la réinitialise', () => {
    rechercheParTypologie.set([Typologie.SERVICE]);

    rechercheParTypologie.reinitialise();

    expect(get(rechercheParTypologie)).toEqual([]);
  });
});
