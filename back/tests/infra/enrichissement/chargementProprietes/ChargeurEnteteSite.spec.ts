import { JSDOM } from 'jsdom';
import { describe, expect, it } from 'vitest';

import { ChargeurEnteteSite } from '@infra/enrichissement/chargementProprietes/chargeurEnteteSite.js';

describe('Le chargeur des propriétés de l’en-tête', () => {
  it.each([
    ['', false],
    ['data-sans-menu', true],
  ])('transmet la variante correspondant aux attributs %s', async (attributs, sansMenu) => {
    const dom = new JSDOM(`<div id="entete-site" ${attributs}></div>`);

    expect(await new ChargeurEnteteSite().charge(dom)).toEqual({ sansMenu });
  });
});
