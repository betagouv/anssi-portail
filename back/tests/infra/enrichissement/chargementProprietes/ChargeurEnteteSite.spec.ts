import { JSDOM } from 'jsdom';
import { describe, expect, it } from 'vitest';

import { ChargeurEnteteSite } from '@infra/enrichissement/chargementProprietes/chargeurEnteteSite.js';

describe('Le chargeur des propriétés de l’en-tête', () => {
  it.each([
    ['', false, false],
    ['data-sans-navigation', false, true],
    ['data-sans-menu', true, false],
  ])('transmet la variante correspondant aux attributs %s', async (attributs, sansMenu, sansNavigation) => {
    const dom = new JSDOM(`<div id="entete-site" ${attributs}></div>`);

    expect(await new ChargeurEnteteSite().charge(dom)).toEqual({ sansMenu, sansNavigation });
  });
});
