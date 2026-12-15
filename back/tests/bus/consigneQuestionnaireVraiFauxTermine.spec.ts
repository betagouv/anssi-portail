import { describe, expect, it, vi } from 'vitest';

import { consigneQuestionnaireVraiFauxTermine } from '@bus/consigneQuestionnaireVraiFauxTermine.js';
import { QuestionnaireVraiFauxTerminé } from '@bus/evenements/questionnaireVraiFauxTermine.js';
import { AdaptateurHachage } from '@infra/adaptateurHachage.js';
import { adaptateurJournalMemoire } from '@infra/adaptateurJournal.js';

import { fauxAdaptateurHachage } from '../api/fauxObjets.js';
import { fabriqueAdaptateurHorloge } from '../infra/adaptateurHorlogePourLesTests.js';

describe('L’abonnement qui consigne la fin d’un questionnaire vrai/faux dans le journal', () => {
  it('consigne un évènement QuestionnaireVraiFauxTerminé pour un utilisateur identifié', async () => {
    const consigneÉvènement = vi.spyOn(adaptateurJournalMemoire, 'consigneEvenement');
    const adaptateurHorloge = fabriqueAdaptateurHorloge('2025-03-10T00:00:00Z');
    const adaptateurHachage: AdaptateurHachage = {
      ...fauxAdaptateurHachage,
      hache: (valeur) => `${valeur}-hacheHMAC`,
    };

    await consigneQuestionnaireVraiFauxTermine({
      adaptateurJournal: adaptateurJournalMemoire,
      adaptateurHorloge,
      adaptateurHachage,
    })(
      new QuestionnaireVraiFauxTerminé({
        idCorrélation: 'id-correlation',
        idResultatTest: 'id-resultat-test',
        email: 'u1@example.com',
        codeRegion: 'FR-IDF',
        codeSecteur: 'A',
        codeTrancheEffectif: '00',
      })
    );

    expect(consigneÉvènement).toHaveBeenCalledExactlyOnceWith({
      type: 'QUESTIONNAIRE_VRAI_FAUX_TERMINE',
      donnees: {
        idCorrélation: 'id-correlation',
        idResultatTest: 'id-resultat-test',
        idUtilisateur: 'u1@example.com-hacheHMAC',
        codeRegion: 'FR-IDF',
        codeSecteur: 'A',
        codeTrancheEffectif: '00',
      },
      date: Temporal.Instant.from('2025-03-10T00:00:00Z'),
    });
  });

  it('consigne un évènement QuestionnaireVraiFauxTerminé pour un utilisateur anonyme', async () => {
    const consigneÉvènement = vi.spyOn(adaptateurJournalMemoire, 'consigneEvenement');
    const adaptateurHorloge = fabriqueAdaptateurHorloge('2025-03-10T00:00:00Z');
    const adaptateurHachage: AdaptateurHachage = {
      ...fauxAdaptateurHachage,
      hache: (valeur) => `${valeur}-hacheHMAC`,
    };

    await consigneQuestionnaireVraiFauxTermine({
      adaptateurJournal: adaptateurJournalMemoire,
      adaptateurHorloge,
      adaptateurHachage,
    })(
      new QuestionnaireVraiFauxTerminé({
        idCorrélation: 'id-correlation',
        idResultatTest: 'id-resultat-test',
      })
    );

    expect(consigneÉvènement).toHaveBeenCalledExactlyOnceWith({
      type: 'QUESTIONNAIRE_VRAI_FAUX_TERMINE',
      donnees: {
        idCorrélation: 'id-correlation',
        idResultatTest: 'id-resultat-test',
      },
      date: Temporal.Instant.from('2025-03-10T00:00:00Z'),
    });
  });
});
