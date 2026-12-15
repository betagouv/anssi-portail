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

  function créeÉvaluateur(idQuestion: string, réponseUtilisateur: boolean) {
    return new ÉvaluateurRéponseVraiFaux(
      [questionVraieFaussePME, new ConstructeurDeQuestionVraieFausse().avecLIdQuestion('dernièreQuestion').construis()],
      idQuestion,
      réponseUtilisateur,
      'idCorrélation',
      entrepôtRésultatTestVraiFaux
    );
  }

  describe("lors de l'évaluation d'une réponse", () => {
    describe('anonyme', () => {
      it('reconnait une bonne réponse', async () => {
        const évaluateur = créeÉvaluateur('idQuestion1', false);
        await évaluateur.évalue({
          busÉvénements,
          score: '4/6',
        });

        const événement = busÉvénements.recupereEvenement(QuestionnaireVraiFauxRéponseSoumise);
        expect(événement).toEqual({
          idCorrélation: 'idCorrélation',
          idQuestion: 'idQuestion1',
          réponseCorrecte: true,
          email: undefined,
          codeRegion: undefined,
          codeSecteur: undefined,
          codeTrancheEffectif: undefined,
        });
      });

      it('reconnait une mauvaise réponse', async () => {
        const évaluateur = créeÉvaluateur('idQuestion1', true);
        await évaluateur.évalue({
          busÉvénements,
          score: '4/6',
        });

        const événement = busÉvénements.recupereEvenement(QuestionnaireVraiFauxRéponseSoumise);
        expect(événement).toEqual({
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
        const évaluateur = créeÉvaluateur('idInconnu', true);
        await expect(
          évaluateur.évalue({
            busÉvénements,
            score: '4/6',
          })
        ).rejects.toMatchObject({ message: 'réponse à une question inconnue : idInconnu' });
        expect(busÉvénements.naPasRecuDEvenement(QuestionnaireVraiFauxRéponseSoumise)).toBeTruthy();
      });

      it('signale la complétion de l’évaluateur si la réponse cible la dernière question', async () => {
        const évaluateur = créeÉvaluateur('dernièreQuestion', true);
        await évaluateur.évalue({
          busÉvénements,
          score: '4/6',
        });

        const événement = busÉvénements.recupereEvenement(QuestionnaireVraiFauxTerminé);
        expect(événement?.idCorrélation).toBe('idCorrélation');
      });

      it('porte l’identifiant du résultat entreposé dans l’événement de fin de test', async () => {
        const évaluateur = créeÉvaluateur('dernièreQuestion', true);
        await évaluateur.évalue({
          busÉvénements,
          score: '4/6',
        });

        const événement = busÉvénements.recupereEvenement(QuestionnaireVraiFauxTerminé);
        expect(événement?.idResultatTest).toBe((await entrepôtRésultatTestVraiFaux.tous())[0].id);
      });

      it('ne signale pas la complétion du évaluateur si la réponse ne cible pas la dernière question', async () => {
        const évaluateur = créeÉvaluateur(questionVraieFaussePME.idQuestion, true);

        await évaluateur.évalue({
          busÉvénements,
          score: '4/6',
        });

        expect(busÉvénements.naPasRecuDEvenement(QuestionnaireVraiFauxTerminé)).toBeTruthy();
      });

      it('ne publie pas d’événement de revendication de la propriété', async () => {
        const évaluateur = créeÉvaluateur('dernièreQuestion', true);
        await évaluateur.évalue({ busÉvénements, score: '4/6' });

        expect(busÉvénements.naPasRecuDEvenement(ProprieteTestRevendiquee)).toBeTruthy();
      });

      it('entrepose la complétion du test sans utilisateur', async () => {
        const évaluateur = créeÉvaluateur('dernièreQuestion', true);
        await évaluateur.évalue({
          busÉvénements,
          score: '1/6',
        });

        expect(await entrepôtRésultatTestVraiFaux.taille()).toEqual(1);
        expect((await entrepôtRésultatTestVraiFaux.tous())[0].utilisateur).toBeUndefined();
      });
    });

    describe("venant d'un utilisateur connecté", () => {
      it("enrichit l'événement de réponse avec les données utilisateur", async () => {
        const évaluateur = créeÉvaluateur('idQuestion1', false);
        await évaluateur.évalue({
          busÉvénements,
          utilisateur: jeanneDupont,
          score: '4/6',
        });

        const événement = busÉvénements.recupereEvenement(QuestionnaireVraiFauxRéponseSoumise);
        expect(événement?.email).toBe('jeanne.dupont@user.com');
        expect(événement?.codeSecteur).toBe('A');
        expect(événement?.codeRegion).toBe('FR-971');
        expect(événement?.codeTrancheEffectif).toBe('11');
      });

      it("enrichit l'événement de complétion de l’évaluateur avec les données utilisateur", async () => {
        const évaluateur = créeÉvaluateur('dernièreQuestion', true);
        await évaluateur.évalue({
          busÉvénements,
          utilisateur: jeanneDupont,
          score: '6/6',
        });

        const événement = busÉvénements.recupereEvenement(QuestionnaireVraiFauxTerminé);
        expect(événement?.email).toBe('jeanne.dupont@user.com');
        expect(événement?.codeSecteur).toBe('A');
        expect(événement?.codeRegion).toBe('FR-971');
        expect(événement?.codeTrancheEffectif).toBe('11');
      });

      it('publie l’événement de revendication de la propriété à la dernière question', async () => {
        const évaluateur = créeÉvaluateur('dernièreQuestion', true);
        await évaluateur.évalue({ busÉvénements, utilisateur: jeanneDupont, score: '4/6' });

        const événement = busÉvénements.recupereEvenement(ProprieteTestRevendiquee);
        expect(événement?.utilisateur).toBe(jeanneDupont);
        expect(événement?.idResultatTest).toBe((await entrepôtRésultatTestVraiFaux.tous())[0].id);
      });

      it('ne publie pas d’événement de revendication tant que le test n’est pas fini', async () => {
        const évaluateur = créeÉvaluateur('idQuestion1', true);
        await évaluateur.évalue({ busÉvénements, utilisateur: jeanneDupont, score: '4/6' });

        expect(busÉvénements.naPasRecuDEvenement(ProprieteTestRevendiquee)).toBeTruthy();
      });

      it('entrepose la complétion du test avec son score', async () => {
        const évaluateur = créeÉvaluateur('dernièreQuestion', true);
        await évaluateur.évalue({
          busÉvénements,
          utilisateur: jeanneDupont,
          score: '1/6',
        });

        expect(await entrepôtRésultatTestVraiFaux.taille()).toEqual(1);

        const résultatDeTest = (await entrepôtRésultatTestVraiFaux.tous())[0];
        expect(résultatDeTest).toBeDefined();
        expect(résultatDeTest.utilisateur).toEqual(jeanneDupont);
        expect(résultatDeTest.score).toEqual('1/6');
        expect(uuidValidate(résultatDeTest.id)).toBeTruthy();
      });
    });
  });
});
