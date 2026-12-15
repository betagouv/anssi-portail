import { beforeEach, describe, expect, it } from 'vitest';

import { ÉvaluateurRéponseRéflexesCyber } from '@metier/mini-tests/reflexes-cyber/reflexesCyber.js';
import { Utilisateur } from '@metier/utilisateur.js';
import { ProprieteTestRevendiquee } from '@bus/evenements/proprieteTestRevendiquee.js';
import { SimulationRéflexesCyberRéponseSoumise } from '@bus/evenements/simulationReflexesCyberReponseSoumise.js';
import { SimulationRéflexesCyberTerminé } from '@bus/evenements/simulationReflexesCyberTermine.js';

import { fauxRapporteur } from '../../../api/fauxObjets.js';
import { jeanneDupont } from '../../../api/objetsPretsALEmploi.js';
import { fabriqueBusPourLesTests, MockBusEvenement } from '../../../bus/busPourLesTests.js';
import { EntrepôtRésultatTestRéflexesCyberMémoire } from '../../../persistance/entrepotResultatTestReflexesCyberMemoire.js';

const NUMÉRO_DERNIÈRE_RÉPONSE = 6;

describe('Un évaluateur de réponse réflexes cyber', () => {
  let entrepôtRésultatTestRéflexesCyber: EntrepôtRésultatTestRéflexesCyberMémoire;
  let busÉvénements: MockBusEvenement;

  beforeEach(() => {
    entrepôtRésultatTestRéflexesCyber = new EntrepôtRésultatTestRéflexesCyberMémoire();
    busÉvénements = fabriqueBusPourLesTests(fauxRapporteur);
  });

  const évalue = async ({
    utilisateur,
    numéroRéponse = 1,
  }: {
    utilisateur?: Utilisateur;
    numéroRéponse?: number;
  } = {}) => {
    const évaluateur = new ÉvaluateurRéponseRéflexesCyber(
      numéroRéponse,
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

  describe('pour un utilisateur anonyme', () => {
    it('publie l’événement de réponse soumise', async () => {
      await évalue({ numéroRéponse: 1 });

      expect(busÉvénements.aRecuUnEvenement(SimulationRéflexesCyberRéponseSoumise)).toBeTruthy();
    });
  });

  describe('pour un utilisateur connecté', () => {
    it('enrichit l’événement de réponse soumise avec les données utilisateur', async () => {
      await évalue({ utilisateur: jeanneDupont, numéroRéponse: 4 });

      const événement = busÉvénements.recupereEvenement(SimulationRéflexesCyberRéponseSoumise);
      expect(événement?.codeRegion).toBe('FR-971');
      expect(événement?.codeSecteur).toBe('A');
      expect(événement?.codeTrancheEffectif).toBe('11');
    });
  });

  describe('lorsque la réponse n’est pas la dernière', () => {
    it('ne publie pas d’événement de fin de simulation', async () => {
      await évalue({ numéroRéponse: 4 });

      expect(busÉvénements.naPasRecuDEvenement(SimulationRéflexesCyberTerminé)).toBeTruthy();
    });

    it('ne publie pas d’événement de revendication de la propriété', async () => {
      await évalue({ utilisateur: jeanneDupont, numéroRéponse: 5 });

      expect(busÉvénements.naPasRecuDEvenement(ProprieteTestRevendiquee)).toBeTruthy();
    });

    it('n’entrepose pas de résultat', async () => {
      await évalue({ utilisateur: jeanneDupont, numéroRéponse: 5 });

      expect(await entrepôtRésultatTestRéflexesCyber.taille()).toBe(0);
    });
  });

  describe('lorsque la réponse est la dernière', () => {
    it('publie l’événement de fin de simulation', async () => {
      await évalue({ numéroRéponse: NUMÉRO_DERNIÈRE_RÉPONSE });

      expect(busÉvénements.aRecuUnEvenement(SimulationRéflexesCyberTerminé)).toBeTruthy();
    });

    it('porte l’identifiant du résultat entreposé dans l’événement de fin de simulation', async () => {
      await évalue({ numéroRéponse: NUMÉRO_DERNIÈRE_RÉPONSE });

      const événement = busÉvénements.recupereEvenement(SimulationRéflexesCyberTerminé);
      expect(événement?.idResultatTest).toBe((await entrepôtRésultatTestRéflexesCyber.tous())[0].id);
    });

    describe('pour un utilisateur anonyme', () => {
      it('ne publie pas d’événement de revendication de la propriété', async () => {
        await évalue({ numéroRéponse: NUMÉRO_DERNIÈRE_RÉPONSE });

        expect(busÉvénements.naPasRecuDEvenement(ProprieteTestRevendiquee)).toBeTruthy();
      });

      it('entrepose un résultat sans utilisateur', async () => {
        await évalue({ numéroRéponse: NUMÉRO_DERNIÈRE_RÉPONSE });

        expect(await entrepôtRésultatTestRéflexesCyber.taille()).toBe(1);
        expect((await entrepôtRésultatTestRéflexesCyber.tous())[0].utilisateur).toBeUndefined();
      });
    });

    describe('pour un utilisateur connecté', () => {
      it('publie l’événement de revendication de la propriété', async () => {
        await évalue({ utilisateur: jeanneDupont, numéroRéponse: NUMÉRO_DERNIÈRE_RÉPONSE });

        const événement = busÉvénements.recupereEvenement(ProprieteTestRevendiquee);
        expect(événement?.utilisateur).toBe(jeanneDupont);
        expect(événement?.idResultatTest).toBe((await entrepôtRésultatTestRéflexesCyber.tous())[0].id);
      });

      it('enrichit l’événement de fin de simulation avec les données utilisateur', async () => {
        await évalue({ utilisateur: jeanneDupont, numéroRéponse: NUMÉRO_DERNIÈRE_RÉPONSE });

        const événement = busÉvénements.recupereEvenement(SimulationRéflexesCyberTerminé);
        expect(événement?.codeRegion).toBe('FR-971');
        expect(événement?.codeSecteur).toBe('A');
        expect(événement?.codeTrancheEffectif).toBe('11');
      });

      it('entrepose le résultat avec son score', async () => {
        await évalue({ utilisateur: jeanneDupont, numéroRéponse: NUMÉRO_DERNIÈRE_RÉPONSE });

        expect(await entrepôtRésultatTestRéflexesCyber.taille()).toBe(1);
        const résultat = (await entrepôtRésultatTestRéflexesCyber.tous())[0];
        expect(résultat.score).toBe('5/6');
        expect(résultat.utilisateur?.email).toBe(jeanneDupont.email);
        expect(résultat.dateRealisation).toBeInstanceOf(Date);
      });
    });
  });
});
