import { beforeEach, describe, expect, it } from 'vitest';

import { ÉvaluateurRéponseRéflexesCyber } from '@metier/mini-tests/reflexes-cyber/reflexesCyber.js';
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

    it('entrepose un résultat sans utilisateur pour un utilisateur anonyme', async () => {
      await évalueLaRéponse(6);

      expect(await entrepôtRésultatTestRéflexesCyber.taille()).toBe(1);
      expect((await entrepôtRésultatTestRéflexesCyber.tous())[0].utilisateur).toBeUndefined();
    });
  });

  it('n’entrepose pas de résultat avant la dernière réponse', async () => {
    await évalueLaRéponse(5, jeanneDupont);

    expect(await entrepôtRésultatTestRéflexesCyber.taille()).toBe(0);
  });
});
