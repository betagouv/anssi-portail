import { validate as uuidValidate } from 'uuid';
import { beforeEach, describe, expect, it } from 'vitest';

import { ÉvaluateurRéponseVraiFaux } from '@metier/mini-tests/vrai-faux/evaluateurReponseVraiFaux.js';
import { ProprieteTestRevendiquee } from '@bus/evenements/proprieteTestRevendiquee.js';
import { QuestionnaireVraiFauxRéponseSoumise } from '@bus/evenements/questionnaireVraiFauxReponseSoumise.js';
import { QuestionnaireVraiFauxTerminé } from '@bus/evenements/questionnaireVraiFauxTermine.js';

import { fauxRapporteur } from '../../../api/fauxObjets.js';
import { ConstructeurDeQuestionVraieFausse } from '../../../api/mini-tests/vrai-faux/constructeurDeQuestionVraieFausse.js';
import { jeanneDupont, questionVraieFaussePME } from '../../../api/objetsPretsALEmploi.js';
import { fabriqueBusPourLesTests, MockBusEvenement } from '../../../bus/busPourLesTests.js';
import { EntrepôtRésultatTestVraiFauxMémoire } from '../../../persistance/entrepotResultatTestVraiFauxMemoire.js';

describe('Un évaluateur de réponse vrai-faux', () => {
  let entrepôtRésultatTestVraiFaux: EntrepôtRésultatTestVraiFauxMémoire;

  let busÉvénements: MockBusEvenement;

  beforeEach(() => {
    entrepôtRésultatTestVraiFaux = new EntrepôtRésultatTestVraiFauxMémoire();

    busÉvénements = fabriqueBusPourLesTests(fauxRapporteur);
  });

  const évalue = async ({
    idQuestion = 'idQuestion1',
    réponseUtilisateur = true,
    utilisateur,
    score = '4/6',
  }: {
    idQuestion?: string;
    réponseUtilisateur?: boolean;
    utilisateur?: typeof jeanneDupont;
    score?: string;
  } = {}) => {
    const évaluateur = new ÉvaluateurRéponseVraiFaux(
      [questionVraieFaussePME, new ConstructeurDeQuestionVraieFausse().avecLIdQuestion('dernièreQuestion').construis()],
      idQuestion,
      réponseUtilisateur,
      'idCorrélation',
      entrepôtRésultatTestVraiFaux
    );
    await évaluateur.évalue({ busÉvénements, utilisateur, score });
  };

  describe('pour un utilisateur anonyme', () => {
    it('reconnaît une bonne réponse', async () => {
      await évalue({ idQuestion: 'idQuestion1', réponseUtilisateur: false });

      expect(busÉvénements.recupereEvenement(QuestionnaireVraiFauxRéponseSoumise)).toEqual({
        idCorrélation: 'idCorrélation',
        idQuestion: 'idQuestion1',
        réponseCorrecte: true,
        email: undefined,
        codeRegion: undefined,
        codeSecteur: undefined,
        codeTrancheEffectif: undefined,
      });
    });

    it('reconnaît une mauvaise réponse', async () => {
      await évalue({ idQuestion: 'idQuestion1', réponseUtilisateur: true });

      expect(busÉvénements.recupereEvenement(QuestionnaireVraiFauxRéponseSoumise)).toEqual({
        idCorrélation: 'idCorrélation',
        idQuestion: 'idQuestion1',
        réponseCorrecte: false,
        email: undefined,
        codeRegion: undefined,
        codeSecteur: undefined,
        codeTrancheEffectif: undefined,
      });
    });

    it('lève une erreur si la question est inconnue', async () => {
      await expect(évalue({ idQuestion: 'idInconnu' })).rejects.toMatchObject({
        message: 'réponse à une question inconnue : idInconnu',
      });
      expect(busÉvénements.naPasRecuDEvenement(QuestionnaireVraiFauxRéponseSoumise)).toBeTruthy();
    });
  });

  describe('pour un utilisateur connecté', () => {
    it('enrichit l’événement de réponse soumise avec les données utilisateur', async () => {
      await évalue({ idQuestion: 'idQuestion1', réponseUtilisateur: false, utilisateur: jeanneDupont });

      const événement = busÉvénements.recupereEvenement(QuestionnaireVraiFauxRéponseSoumise);
      expect(événement?.email).toBe('jeanne.dupont@user.com');
      expect(événement?.codeSecteur).toBe('A');
      expect(événement?.codeRegion).toBe('FR-971');
      expect(événement?.codeTrancheEffectif).toBe('11');
    });
  });

  describe('lorsque la réponse n’est pas la dernière', () => {
    it('ne publie pas d’événement de fin de test', async () => {
      await évalue({ idQuestion: questionVraieFaussePME.idQuestion });

      expect(busÉvénements.naPasRecuDEvenement(QuestionnaireVraiFauxTerminé)).toBeTruthy();
    });

    it('ne publie pas d’événement de revendication de la propriété', async () => {
      await évalue({ idQuestion: 'idQuestion1', utilisateur: jeanneDupont });

      expect(busÉvénements.naPasRecuDEvenement(ProprieteTestRevendiquee)).toBeTruthy();
    });
  });

  describe('lorsque la réponse est la dernière', () => {
    it('publie l’événement de fin de test', async () => {
      await évalue({ idQuestion: 'dernièreQuestion' });

      expect(busÉvénements.recupereEvenement(QuestionnaireVraiFauxTerminé)?.idCorrélation).toBe('idCorrélation');
    });

    it('porte l’identifiant du résultat entreposé dans l’événement de fin de test', async () => {
      await évalue({ idQuestion: 'dernièreQuestion' });

      const événement = busÉvénements.recupereEvenement(QuestionnaireVraiFauxTerminé);
      expect(événement?.idResultatTest).toBe((await entrepôtRésultatTestVraiFaux.tous())[0].id);
    });

    describe('pour un utilisateur anonyme', () => {
      it('ne publie pas d’événement de revendication de la propriété', async () => {
        await évalue({ idQuestion: 'dernièreQuestion' });

        expect(busÉvénements.naPasRecuDEvenement(ProprieteTestRevendiquee)).toBeTruthy();
      });

      it('entrepose un résultat sans utilisateur', async () => {
        await évalue({ idQuestion: 'dernièreQuestion', score: '1/6' });

        expect(await entrepôtRésultatTestVraiFaux.taille()).toEqual(1);
        expect((await entrepôtRésultatTestVraiFaux.tous())[0].utilisateur).toBeUndefined();
      });
    });

    describe('pour un utilisateur connecté', () => {
      it('publie l’événement de revendication de la propriété', async () => {
        await évalue({ idQuestion: 'dernièreQuestion', utilisateur: jeanneDupont });

        const événement = busÉvénements.recupereEvenement(ProprieteTestRevendiquee);
        expect(événement?.utilisateur).toBe(jeanneDupont);
        expect(événement?.idResultatTest).toBe((await entrepôtRésultatTestVraiFaux.tous())[0].id);
      });

      it('enrichit l’événement de fin de test avec les données utilisateur', async () => {
        await évalue({ idQuestion: 'dernièreQuestion', utilisateur: jeanneDupont, score: '6/6' });

        const événement = busÉvénements.recupereEvenement(QuestionnaireVraiFauxTerminé);
        expect(événement?.email).toBe('jeanne.dupont@user.com');
        expect(événement?.codeSecteur).toBe('A');
        expect(événement?.codeRegion).toBe('FR-971');
        expect(événement?.codeTrancheEffectif).toBe('11');
      });

      it('entrepose le résultat avec son score', async () => {
        await évalue({ idQuestion: 'dernièreQuestion', utilisateur: jeanneDupont, score: '1/6' });

        expect(await entrepôtRésultatTestVraiFaux.taille()).toEqual(1);
        const résultat = (await entrepôtRésultatTestVraiFaux.tous())[0];
        expect(résultat.utilisateur).toEqual(jeanneDupont);
        expect(résultat.score).toEqual('1/6');
        expect(uuidValidate(résultat.id)).toBeTruthy();
      });
    });
  });
});
