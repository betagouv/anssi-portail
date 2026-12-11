import { opérationsMiniTests } from '#server/application/mini-tests/operationsMiniTests';
import { unRésultatDeTestDeMaturité } from '#tests/support/constructeurs/constructeurResultatTestMaturite';
import { configurationDeTestDuServeur } from '#tests/support/fauxObjets';
import { jeanneDupont } from '#tests/support/objetsPretsALEmploi';
import { EntrepôtRésultatTestExpositionMémoire } from '#tests/support/persistance/entrepotResultatTestExpositionMemoire';
import { EntrepôtRésultatTestHameçonnageMémoire } from '#tests/support/persistance/entrepotResultatTestHameconnageMemoire';
import { EntrepôtRésultatTestMaturitéMémoire } from '#tests/support/persistance/entrepotResultatTestMaturiteMemoire';
import { EntrepôtRésultatTestRéflexesCyberMémoire } from '#tests/support/persistance/entrepotResultatTestReflexesCyberMemoire';
import { EntrepôtRésultatTestVraiFauxMémoire } from '#tests/support/persistance/entrepotResultatTestVraiFauxMemoire';
import { beforeEach, describe, expect, it } from 'vitest';

import { RésultatTestExposition } from '@metier/mini-tests/exposition/resultatTestExposition.js';
import { RésultatTestHameçonnage } from '@metier/mini-tests/hameconnage/resultatTestHameconnage.js';
import { RésultatTestRéflexesCyber } from '@metier/mini-tests/reflexes-cyber/resultatTestReflexesCyber.js';
import { RésultatTestVraiFaux } from '@metier/mini-tests/vrai-faux/resultatTestVraiFaux.js';

describe('Les résultats de mini-tests du compte', () => {
  let miniTests: ReturnType<typeof opérationsMiniTests>;
  let entrepôtRésultatTestMaturité: EntrepôtRésultatTestMaturitéMémoire;
  let entrepôtRésultatTestVraiFaux: EntrepôtRésultatTestVraiFauxMémoire;
  let entrepôtRésultatTestExposition: EntrepôtRésultatTestExpositionMémoire;
  let entrepôtRésultatTestHameçonnage: EntrepôtRésultatTestHameçonnageMémoire;
  let entrepôtRésultatTestRéflexesCyber: EntrepôtRésultatTestRéflexesCyberMémoire;

  beforeEach(async () => {
    entrepôtRésultatTestMaturité = new EntrepôtRésultatTestMaturitéMémoire();
    entrepôtRésultatTestVraiFaux = new EntrepôtRésultatTestVraiFauxMémoire();
    entrepôtRésultatTestExposition = new EntrepôtRésultatTestExpositionMémoire();
    entrepôtRésultatTestHameçonnage = new EntrepôtRésultatTestHameçonnageMémoire();
    entrepôtRésultatTestRéflexesCyber = new EntrepôtRésultatTestRéflexesCyberMémoire();
    miniTests = opérationsMiniTests({
      ...configurationDeTestDuServeur,
      entrepôtRésultatTestMaturité,
      entrepôtRésultatTestVraiFaux,
      entrepôtRésultatTestExposition,
      entrepôtRésultatTestHameçonnage,
      entrepôtRésultatTestRéflexesCyber,
    });
  });

  it('indique que le test de maturité a été réalisé', async () => {
    await entrepôtRésultatTestMaturité.ajoute(await unRésultatDeTestDeMaturité().pour(jeanneDupont).construis());

    const résultats = await miniTests.chargeRésultats(jeanneDupont);

    expect(résultats?.maturité.réalisé).toBe(true);
  });

  it('indique le niveau du test de maturité', async () => {
    const résultatTestDeMaturité = await unRésultatDeTestDeMaturité().pour(jeanneDupont).construis();

    await entrepôtRésultatTestMaturité.ajoute(résultatTestDeMaturité);

    const résultats = await miniTests.chargeRésultats(jeanneDupont);

    expect(résultats?.maturité.réalisé).toBe(true);
    expect(résultats?.maturité.niveau).toBe(résultatTestDeMaturité.niveau());
  });

  it('indique que le test de maturité n’a pas été réalisé', async () => {
    const résultats = await miniTests.chargeRésultats(jeanneDupont);

    expect(résultats?.maturité.réalisé).toBe(false);
  });

  it('indique que le test vrai-faux a été réalisé', async () => {
    await entrepôtRésultatTestVraiFaux.ajoute(
      new RésultatTestVraiFaux({
        utilisateur: jeanneDupont,
        score: '3',
      })
    );

    const résultats = await miniTests.chargeRésultats(jeanneDupont);

    expect(résultats?.vraiFaux.réalisé).toBe(true);
  });

  it('indique que le test vrai-faux n’a pas été réalisé', async () => {
    const résultats = await miniTests.chargeRésultats(jeanneDupont);

    expect(résultats?.vraiFaux.réalisé).toBe(false);
  });

  it('indique que le test d’exposition a été réalisé', async () => {
    await entrepôtRésultatTestExposition.ajoute(new RésultatTestExposition({ utilisateur: jeanneDupont }));

    const résultats = await miniTests.chargeRésultats(jeanneDupont);

    expect(résultats?.exposition.réalisé).toBe(true);
  });

  it('indique que le test d’exposition n’a pas été réalisé', async () => {
    const résultats = await miniTests.chargeRésultats(jeanneDupont);

    expect(résultats?.exposition.réalisé).toBe(false);
  });

  it('indique que le test hameçonnage a été réalisé', async () => {
    await entrepôtRésultatTestHameçonnage.ajoute(
      new RésultatTestHameçonnage({ utilisateur: jeanneDupont, score: '3' })
    );

    const résultats = await miniTests.chargeRésultats(jeanneDupont);

    expect(résultats?.hameçonnage.réalisé).toBe(true);
  });

  it('indique que le test hameçonnage n’a pas été réalisé', async () => {
    const résultats = await miniTests.chargeRésultats(jeanneDupont);

    expect(résultats?.hameçonnage.réalisé).toBe(false);
  });

  it('indique que le test réflexes cyber a été réalisé', async () => {
    await entrepôtRésultatTestRéflexesCyber.ajoute(
      new RésultatTestRéflexesCyber({ utilisateur: jeanneDupont, score: '2' })
    );

    const résultats = await miniTests.chargeRésultats(jeanneDupont);

    expect(résultats?.réflexesCyber.réalisé).toBe(true);
  });

  it('indique que le test réflexes cyber n’a pas été réalisé', async () => {
    const résultats = await miniTests.chargeRésultats(jeanneDupont);

    expect(résultats?.réflexesCyber.réalisé).toBe(false);
  });
});
