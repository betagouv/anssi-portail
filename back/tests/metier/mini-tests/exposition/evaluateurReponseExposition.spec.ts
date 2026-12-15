import { beforeEach, describe, expect, it } from 'vitest';

import { ÉvaluateurRéponseExposition } from '@metier/mini-tests/exposition/evaluateurReponseExposition.js';
import { ProprieteTestRevendiquee } from '@bus/evenements/proprieteTestRevendiquee.js';
import { TestExpositionRéalisé } from '@bus/evenements/TestExpositionRealise.js';

import { fauxRapporteur } from '../../../api/fauxObjets.js';
import { jeanneDupont } from '../../../api/objetsPretsALEmploi.js';
import { fabriqueBusPourLesTests, MockBusEvenement } from '../../../bus/busPourLesTests.js';
import { EntrepôtRésultatTestExpositionMémoire } from '../../../persistance/entrepotResultatTestExpositionMemoire.js';

describe('Un évaluateur de réponse Exposition', () => {
  let entrepôtRésultatTestExposition: EntrepôtRésultatTestExpositionMémoire;
  let busÉvénements: MockBusEvenement;

  beforeEach(() => {
    entrepôtRésultatTestExposition = new EntrepôtRésultatTestExpositionMémoire();
    busÉvénements = fabriqueBusPourLesTests(fauxRapporteur);
  });

  const évalue = async (utilisateur?: typeof jeanneDupont) => {
    const évaluateur = new ÉvaluateurRéponseExposition(
      'association',
      'energie',
      ['subco', 'rd'],
      entrepôtRésultatTestExposition
    );
    await évaluateur.évalue({
      busÉvénements,
      utilisateur,
    });
  };

  describe('pour un utilisateur anonyme', () => {
    it('publie l’événement de réalisation du test avec les réponses', async () => {
      await évalue();

      const résultatEntreposé = (await entrepôtRésultatTestExposition.tous())[0];
      expect(busÉvénements.recupereEvenement(TestExpositionRéalisé)).toEqual({
        typeOrganisation: 'association',
        secteur: 'energie',
        facteursAggravant: ['subco', 'rd'],
        idResultatTest: résultatEntreposé.id,
        email: undefined,
        codeRegion: undefined,
        codeSecteur: undefined,
        codeTrancheEffectif: undefined,
      });
    });

    it('entrepose un résultat sans utilisateur', async () => {
      await évalue();

      expect(await entrepôtRésultatTestExposition.taille()).toBe(1);
      expect((await entrepôtRésultatTestExposition.tous())[0].utilisateur).toBeUndefined();
    });

    it('ne publie pas d’événement de revendication de la propriété', async () => {
      await évalue();

      expect(busÉvénements.naPasRecuDEvenement(ProprieteTestRevendiquee)).toBeTruthy();
    });
  });

  describe('pour un utilisateur connecté', () => {
    it('publie l’événement de revendication de la propriété du résultat', async () => {
      await évalue(jeanneDupont);

      const événement = busÉvénements.recupereEvenement(ProprieteTestRevendiquee);
      expect(événement?.utilisateur).toBe(jeanneDupont);
      expect(événement?.idResultatTest).toBe((await entrepôtRésultatTestExposition.tous())[0].id);
    });

    it('enrichit l’événement avec les données utilisateur', async () => {
      await évalue(jeanneDupont);

      const événement = busÉvénements.recupereEvenement(TestExpositionRéalisé);
      expect(événement?.email).toBe('jeanne.dupont@user.com');
      expect(événement?.codeSecteur).toBe('A');
      expect(événement?.codeRegion).toBe('FR-971');
      expect(événement?.codeTrancheEffectif).toBe('11');
    });

    it('entrepose la réalisation du test avec sa date', async () => {
      await évalue(jeanneDupont);

      expect(await entrepôtRésultatTestExposition.taille()).toBe(1);
      const résultat = (await entrepôtRésultatTestExposition.tous())[0];
      expect(résultat.utilisateur?.email).toBe(jeanneDupont.email);
      expect(résultat.dateRealisation).toBeInstanceOf(Date);
    });
  });
});
