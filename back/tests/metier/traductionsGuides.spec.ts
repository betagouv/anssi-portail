import { describe, expect, it } from 'vitest';

import { Guide } from '@metier/guide.js';
import { traductionDuGuide } from '@metier/traductionsGuides.js';

import { guideDevsecops } from '../api/objetsPretsALEmploi.js';

describe('Les traductions des guides', () => {
  const français = guideDevsecops();
  const anglais = new Guide({ ...français, id: 'en-devsecops', langue: 'EN' });

  it('retrouve la traduction dans les deux sens', () => {
    const guides = [français, anglais];
    expect(traductionDuGuide(français, guides)).toBe(anglais);
    expect(traductionDuGuide(anglais, guides)).toBe(français);
  });

  it('ne référence pas une traduction absente du catalogue', () => {
    expect(traductionDuGuide(français, [français])).toBeUndefined();
  });

  it('vérifie la langue de la traduction', () => {
    const guideMalRenseigné = new Guide({ ...anglais, langue: 'FR' });
    expect(traductionDuGuide(français, [français, guideMalRenseigné])).toBeUndefined();
  });
});
