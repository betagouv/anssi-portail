import { beforeEach, describe, expect, it } from 'vitest';

import { ÉvaluateurRéponseRéflexesCyber } from '@metier/mini-tests/reflexes-cyber/reflexesCyber.js';
import { ProprieteTestRevendiquee } from '@bus/evenements/proprieteTestRevendiquee.js';
import { SimulationRéflexesCyberRéponseSoumise } from '@bus/evenements/simulationReflexesCyberReponseSoumise.js';
import { SimulationRéflexesCyberTerminé } from '@bus/evenements/simulationReflexesCyberTermine.js';

import { fauxRapporteur } from '../../../api/fauxObjets.js';
import { jeanneDupont } from '../../../api/objetsPretsALEmploi.js';
import { fabriqueBusPourLesTests, MockBusEvenement } from '../../../bus/busPourLesTests.js';
import { EntrepôtRésultatTestRéflexesCyberMémoire } from '../../../persistance/entrepotResultatTestReflexesCyberMemoire.js';

describe('Un évaluateur de réponse Réflexes Cyber', () => {
  let entrepôtRésultatTestRéflexesCyber: EntrepôtRésultatTestRéflexesCyberMémoire;
  let busÉvénements: MockBusEvenement;

  beforeEach(() => {
    entrepôtRésultatTestRéflexesCyber = new EntrepôtRésultatTestRéflexesCyberMémoire();
    busÉvénements = fabriqueBusPourLesTests(fauxRapporteur);
  });

  const évalueLaRéponse = async (numéroÉvènement: number, utilisateur?: typeof jeanneDupont) => {
    const évaluateur = new ÉvaluateurRéponseRéflexesCyber(
      numéroÉvènement,
      'entreprise',
      'direction',
      'bon',
      '01a0a561-2416-726f-84c5-7912f3dfb57e',
      entrepôtRésultatTestRéflexesCyber
    );
    return await évaluateur.évalue({
      busÉvénements,
      utilisateur,
      score: '5/6',
    });
  };

  describe('lors de la dernière réponse', () => {
    it('entrepose le résultat avec le score pour un utilisateur connu', async () => {
      await évalueLaRéponse(6, jeanneDupont);

      expect(await entrepôtRésultatTestRéflexesCyber.taille()).toBe(1);
      const résultat = (await entrepôtRésultatTestRéflexesCyber.tous())[0];
      expect(résultat.score).toBe('5/6');
      expect(résultat.utilisateur?.email).toBe(jeanneDupont.email);
      expect(résultat.dateRealisation).toBeInstanceOf(Date);
    });

    it('porte l’identifiant du résultat entreposé dans l’événement de fin de test', async () => {
      await évalueLaRéponse(6);

      const événement = busÉvénements.recupereEvenement(SimulationRéflexesCyberTerminé);
      expect(événement?.idResultatTest).toBe((await entrepôtRésultatTestRéflexesCyber.tous())[0].id);
    });

    it('publie l’événement de fin de simulation', async () => {
      await évalueLaRéponse(6);

      expect(busÉvénements.aRecuUnEvenement(SimulationRéflexesCyberTerminé)).toBeTruthy();
    });

    it('enrichit l’événement de fin avec les informations de l’utilisateur', async () => {
      await évalueLaRéponse(6, jeanneDupont);

      const événement = busÉvénements.recupereEvenement(SimulationRéflexesCyberTerminé);
      expect(événement?.codeRegion).toBe('FR-971');
      expect(événement?.codeSecteur).toBe('A');
      expect(événement?.codeTrancheEffectif).toBe('11');
    });

    it('publie l’événement de revendication de la propriété pour un utilisateur connecté', async () => {
      await évalueLaRéponse(6, jeanneDupont);

      const événement = busÉvénements.recupereEvenement(ProprieteTestRevendiquee);
      expect(événement?.utilisateur).toBe(jeanneDupont);
      expect(événement?.idResultatTest).toBe((await entrepôtRésultatTestRéflexesCyber.tous())[0].id);
    });

    it('ne publie pas d’événement de revendication de la propriété pour un utilisateur anonyme', async () => {
      await évalueLaRéponse(6);

      expect(busÉvénements.naPasRecuDEvenement(ProprieteTestRevendiquee)).toBeTruthy();
    });

    it('entrepose un résultat sans utilisateur pour un utilisateur anonyme', async () => {
      await évalueLaRéponse(6);

      expect(await entrepôtRésultatTestRéflexesCyber.taille()).toBe(1);
      expect((await entrepôtRésultatTestRéflexesCyber.tous())[0].utilisateur).toBeUndefined();
    });
  });

  describe('à chaque réponse', () => {
    it('publie l’événement de réponse soumise', async () => {
      await évalueLaRéponse(1);

      expect(busÉvénements.aRecuUnEvenement(SimulationRéflexesCyberRéponseSoumise)).toBeTruthy();
    });

    it('enrichit l’événement avec les informations de l’utilisateur', async () => {
      await évalueLaRéponse(4, jeanneDupont);

      const événement = busÉvénements.recupereEvenement(SimulationRéflexesCyberRéponseSoumise);
      expect(événement?.codeRegion).toBe('FR-971');
      expect(événement?.codeSecteur).toBe('A');
      expect(événement?.codeTrancheEffectif).toBe('11');
    });
  });

  describe('avant la dernière réponse', () => {
    it('ne publie pas d’événement de fin de simulation', async () => {
      await évalueLaRéponse(4);

      expect(busÉvénements.naPasRecuDEvenement(SimulationRéflexesCyberTerminé)).toBeTruthy();
    });

    it('ne publie pas d’événement de revendication de la propriété', async () => {
      await évalueLaRéponse(5, jeanneDupont);

      expect(busÉvénements.naPasRecuDEvenement(ProprieteTestRevendiquee)).toBeTruthy();
    });
  });

  it('n’entrepose pas de résultat avant la dernière réponse', async () => {
    await évalueLaRéponse(5, jeanneDupont);

    expect(await entrepôtRésultatTestRéflexesCyber.taille()).toBe(0);
  });
});
