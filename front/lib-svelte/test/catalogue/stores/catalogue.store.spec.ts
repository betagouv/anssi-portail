import { get } from 'svelte/store';
import { describe, expect, it } from 'vitest';

import { catalogueStore } from '@catalogue/stores/catalogue.store';

import { livretEnJeux, mss } from './objetsExemples';

describe('Le store du catalogue', () => {
  it("est une collection d'items", () => {
    const store = get(catalogueStore);

    expect(store.items.length).toBe(0);
  });

  it('peut être initialisé avec des services', () => {
    catalogueStore.initialise([mss()]);

    expect(get(catalogueStore).items.length).toBe(1);
    expect(get(catalogueStore).items[0].nom).toBe('mss');
  });

  it('peut être initialisé avec des ressources', () => {
    catalogueStore.initialise([livretEnJeux()]);

    expect(get(catalogueStore).items.length).toBe(1);
    expect(get(catalogueStore).items[0].nom).toBe('enjeux');
  });
});
