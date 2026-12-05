import { contenus } from '#server/application/contenus/contenus';
import { configurationDeTestDuServeur } from '#tests/support/fauxObjets';
import { guideDevsecops, guideZeroTrust } from '#tests/support/objetsPretsALEmploi';
import { EntrepotGuideMemoire } from '#tests/support/persistance/entrepotGuideMemoire';
import { beforeEach, describe, expect, it } from 'vitest';

import { Guide } from '@metier/guide.js';

describe('Les recommandations de guides', () => {
  let entrepotGuide: EntrepotGuideMemoire;
  let service: ReturnType<typeof contenus>;
  beforeEach(async () => {
    entrepotGuide = new EntrepotGuideMemoire();
    await entrepotGuide.ajoute(guideZeroTrust());
    await entrepotGuide.ajoute(guideDevsecops());
    await entrepotGuide.ajoute(
      new Guide({
        id: 'guide-sans-collection',
        nom: 'Guide sans collection',
        description: '',
        langue: 'FR',
        collections: [],
        listeDocuments: [],
        dateMiseAJour: Temporal.Now.instant(),
        thematique: '',
        besoins: [],
      })
    );
    service = contenus({ ...configurationDeTestDuServeur, entrepotGuide });
  });

  it('ignore un guide inconnu', async () => {
    const guides = await service.guidesDeMêmesCollections('slug-de-guide-inconnu');

    expect(guides).toBeUndefined();
  });

  it('renvoie une liste de guides dont les collections correspondent à au moins une collection du guide ciblé', async () => {
    const guides = await service.guidesDeMêmesCollections('zero-trust');

    expect(guides).toHaveLength(1);
    expect(guides?.[0].id).toBe('devsecops');
  });

  it("renvoie une liste vide si le guide ciblé n'a pas de collection", async () => {
    const guides = await service.guidesDeMêmesCollections('guide-sans-collection');

    expect(guides).toHaveLength(0);
  });
});
