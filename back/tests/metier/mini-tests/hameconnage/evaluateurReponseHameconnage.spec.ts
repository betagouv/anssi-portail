import { beforeEach, describe, expect, it } from 'vitest';

import {
  ÉvaluateurRéponseHameçonnage,
  RéponseHameçonnage,
} from '@metier/mini-tests/hameconnage/evaluateurReponseHameconnage.js';
import { NOMBRE_DE_MAILS_HAMEÇONNAGE } from '@metier/mini-tests/hameconnage/hameconnage.js';
import { ProprieteTestRevendiquee } from '@bus/evenements/proprieteTestRevendiquee.js';
import { TestHameçonnageRéponseSoumise } from '@bus/evenements/testHameconnageReponseSoumise.js';
import { TestHameçonnageTerminé } from '@bus/evenements/testHameconnageTermine.js';

import { fauxRapporteur } from '../../../api/fauxObjets.js';
import { jeanneDupont } from '../../../api/objetsPretsALEmploi.js';
import { fabriqueBusPourLesTests, MockBusEvenement } from '../../../bus/busPourLesTests.js';
import { EntrepôtRésultatTestHameçonnageMémoire } from '../../../persistance/entrepotResultatTestHameconnageMemoire.js';

describe('Un évaluateur de réponse hameçonnage', () => {
  let entrepôtRésultatTestHameçonnage: EntrepôtRésultatTestHameçonnageMémoire;
  let busÉvénements: MockBusEvenement;

  beforeEach(() => {
    entrepôtRésultatTestHameçonnage = new EntrepôtRésultatTestHameçonnageMémoire();
    busÉvénements = fabriqueBusPourLesTests(fauxRapporteur);
  });

  const évalue = async ({
    utilisateur,
    réponse = 'bonne',
    numéroRéponse = 1,
  }: {
    utilisateur?: typeof jeanneDupont;
    réponse?: RéponseHameçonnage;
    numéroRéponse?: number;
  } = {}) => {
    const évaluateur = new ÉvaluateurRéponseHameçonnage(
      'ENEDIS',
      réponse,
      numéroRéponse,
      'idCorrélation',
      entrepôtRésultatTestHameçonnage
    );
    await évaluateur.évalue({ busÉvénements, utilisateur, score: '5/9' });
  };

  describe('pour un utilisateur anonyme', () => {
    it('publie l’événement de réponse soumise pour une bonne réponse', async () => {
      await évalue({ réponse: 'bonne' });

      expect(busÉvénements.recupereEvenement(TestHameçonnageRéponseSoumise)).toEqual({
        idCorrélation: 'idCorrélation',
        idMail: 'ENEDIS',
        réponseCorrecte: true,
        email: undefined,
        codeRegion: undefined,
        codeSecteur: undefined,
        codeTrancheEffectif: undefined,
        parcours: undefined,
      });
    });

    it('reconnaît une mauvaise réponse', async () => {
      await évalue({ réponse: 'mauvaise' });

      expect(busÉvénements.recupereEvenement(TestHameçonnageRéponseSoumise)?.réponseCorrecte).toBe(false);
    });
  });

  describe('pour un utilisateur connecté', () => {
    it('enrichit l’événement de réponse soumise avec les données utilisateur', async () => {
      await évalue({ utilisateur: jeanneDupont });

      const événement = busÉvénements.recupereEvenement(TestHameçonnageRéponseSoumise);
      expect(événement?.email).toBe(jeanneDupont.email);
      expect(événement?.codeRegion).toBe('FR-971');
      expect(événement?.codeSecteur).toBe('A');
      expect(événement?.codeTrancheEffectif).toBe('11');
    });

    it('ajoute le parcours de l’utilisateur à l’événement de réponse soumise', async () => {
      await jeanneDupont.rejoinsParcours('allégé', busÉvénements, 'visite-page-mesure');

      await évalue({ utilisateur: jeanneDupont });

      expect(busÉvénements.recupereEvenement(TestHameçonnageRéponseSoumise)?.parcours).toBe('allégé');
    });
  });

  describe('lorsque la réponse n’est pas la dernière', () => {
    it('ne publie pas d’événement de fin de test', async () => {
      await évalue({ numéroRéponse: NOMBRE_DE_MAILS_HAMEÇONNAGE - 1 });

      expect(busÉvénements.naPasRecuDEvenement(TestHameçonnageTerminé)).toBeTruthy();
    });

    it('ne publie pas d’événement de revendication de la propriété', async () => {
      await évalue({ utilisateur: jeanneDupont, numéroRéponse: NOMBRE_DE_MAILS_HAMEÇONNAGE - 1 });

      expect(busÉvénements.naPasRecuDEvenement(ProprieteTestRevendiquee)).toBeTruthy();
    });

    it('n’entrepose pas de résultat', async () => {
      await évalue({ utilisateur: jeanneDupont, numéroRéponse: NOMBRE_DE_MAILS_HAMEÇONNAGE - 1 });

      expect(await entrepôtRésultatTestHameçonnage.taille()).toBe(0);
    });
  });

  describe('lorsque la réponse est la dernière', () => {
    it('publie l’événement de fin de test', async () => {
      await évalue({ numéroRéponse: NOMBRE_DE_MAILS_HAMEÇONNAGE });

      expect(busÉvénements.aRecuUnEvenement(TestHameçonnageTerminé)).toBeTruthy();
    });

    it('porte l’identifiant du résultat entreposé dans l’événement de fin de test', async () => {
      await évalue({ numéroRéponse: NOMBRE_DE_MAILS_HAMEÇONNAGE });

      const événement = busÉvénements.recupereEvenement(TestHameçonnageTerminé);
      expect(événement?.idResultatTest).toBe((await entrepôtRésultatTestHameçonnage.tous())[0].id);
    });

    describe('pour un utilisateur anonyme', () => {
      it('ne publie pas d’événement de revendication de la propriété', async () => {
        await évalue({ numéroRéponse: NOMBRE_DE_MAILS_HAMEÇONNAGE });

        expect(busÉvénements.naPasRecuDEvenement(ProprieteTestRevendiquee)).toBeTruthy();
      });

      it('entrepose un résultat sans utilisateur', async () => {
        await évalue({ numéroRéponse: NOMBRE_DE_MAILS_HAMEÇONNAGE });

        expect(await entrepôtRésultatTestHameçonnage.taille()).toBe(1);
        expect((await entrepôtRésultatTestHameçonnage.tous())[0].utilisateur).toBeUndefined();
      });
    });

    describe('pour un utilisateur connecté', () => {
      it('publie l’événement de revendication de la propriété', async () => {
        await évalue({ utilisateur: jeanneDupont, numéroRéponse: NOMBRE_DE_MAILS_HAMEÇONNAGE });

        const événement = busÉvénements.recupereEvenement(ProprieteTestRevendiquee);
        expect(événement?.utilisateur).toBe(jeanneDupont);
        expect(événement?.idResultatTest).toBe((await entrepôtRésultatTestHameçonnage.tous())[0].id);
      });

      it('enrichit l’événement de fin de test avec les données utilisateur et le parcours', async () => {
        await jeanneDupont.rejoinsParcours('allégé', busÉvénements, 'visite-page-mesure');

        await évalue({ utilisateur: jeanneDupont, numéroRéponse: NOMBRE_DE_MAILS_HAMEÇONNAGE });

        const événement = busÉvénements.recupereEvenement(TestHameçonnageTerminé);
        expect(événement?.idCorrélation).toBe('idCorrélation');
        expect(événement?.email).toBe(jeanneDupont.email);
        expect(événement?.codeRegion).toBe('FR-971');
        expect(événement?.parcours).toBe('allégé');
      });

      it('entrepose le résultat avec son score', async () => {
        await évalue({ utilisateur: jeanneDupont, numéroRéponse: NOMBRE_DE_MAILS_HAMEÇONNAGE });

        expect(await entrepôtRésultatTestHameçonnage.taille()).toBe(1);
        const résultat = (await entrepôtRésultatTestHameçonnage.tous())[0];
        expect(résultat.utilisateur?.email).toBe(jeanneDupont.email);
        expect(résultat.score).toBe('5/9');
      });
    });
  });
});
