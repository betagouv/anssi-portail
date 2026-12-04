import { get } from 'svelte/store';
import { describe, expect, it } from 'vitest';

import { questionnaireAvecUndo } from '../../../../src/routes/simulateur-nis2/stores/questionnaireAvecUndo.store';

describe("Le store du questionnaire qui permet de faire de l'UNDO", () => {
  it('existe', () => {
    const store = questionnaireAvecUndo;

    expect(get(store).etapeCourante).toEqual('prealable');
  });

  it('permet de revenir en arrière après une réponse', () => {
    const store = questionnaireAvecUndo;

    store.répond({ type: 'VALIDE_ETAPE_PREALABLE' });
    expect(get(store).etapeCourante).toBe('designationOperateurServicesEssentiels');

    store.undo();

    expect(get(store).etapeCourante).toBe('prealable');
  });
});
