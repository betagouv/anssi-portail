import { describe, expect, it, vi } from 'vitest';

import { consigneTestExpositionRealise } from '@bus/consigneTestExpositionRealise.js';
import { TestExpositionRéalisé } from '@bus/evenements/TestExpositionRealise.js';
import { AdaptateurHachage } from '@infra/adaptateurHachage.js';
import { adaptateurJournalMemoire } from '@infra/adaptateurJournal.js';

import { fauxAdaptateurHachage } from '../api/fauxObjets.js';
import { fabriqueAdaptateurHorloge } from '../infra/adaptateurHorlogePourLesTests.js';

describe("L'abonnement qui consigne la réalisation d'un test d'exposition dans le journal", () => {
  it('consigne un évènement de TestExpositionRéalisé pour un utilisateur identifié', async () => {
    const consigneÉvènement = vi.spyOn(adaptateurJournalMemoire, 'consigneEvenement');
    const adaptateurHorloge = fabriqueAdaptateurHorloge('2025-03-10T00:00:00Z');
    const adaptateurHachage: AdaptateurHachage = {
      ...fauxAdaptateurHachage,
      hache: (valeur) => `${valeur}-hacheHMAC`,
    };

    await consigneTestExpositionRealise({
      adaptateurJournal: adaptateurJournalMemoire,
      adaptateurHorloge,
      adaptateurHachage,
    })(
      new TestExpositionRéalisé(
        'tpe-pme-eti',
        'sante',
        ['reputation', 'geo'],
        'id-resultat-test',
        'jeanne.dupont@user.com',
        'FR-971',
        'A',
        '11'
      )
    );

    expect(consigneÉvènement).toHaveBeenCalledExactlyOnceWith({
      type: 'TEST_EXPOSITION_REALISE',
      donnees: {
        typeOrganisation: 'tpe-pme-eti',
        secteur: 'sante',
        facteursAggravant: ['reputation', 'geo'],
        idResultatTest: 'id-resultat-test',
        idUtilisateur: 'jeanne.dupont@user.com-hacheHMAC',
        codeRegion: 'FR-971',
        codeSecteur: 'A',
        codeTrancheEffectif: '11',
      },
      date: Temporal.Instant.from('2025-03-10T00:00:00Z'),
    });
  });

  it('consigne un évènement de TestExpositionRéalisé pour un utilisateur anonyme', async () => {
    const consigneÉvènement = vi.spyOn(adaptateurJournalMemoire, 'consigneEvenement');
    const adaptateurHorloge = fabriqueAdaptateurHorloge('2025-03-10T00:00:00Z');
    const adaptateurHachage: AdaptateurHachage = {
      ...fauxAdaptateurHachage,
      hache: (valeur) => `${valeur}-hacheHMAC`,
    };

    await consigneTestExpositionRealise({
      adaptateurJournal: adaptateurJournalMemoire,
      adaptateurHorloge,
      adaptateurHachage,
    })(new TestExpositionRéalisé('tpe-pme-eti', 'sante', ['reputation', 'geo'], 'id-resultat-test'));

    expect(consigneÉvènement).toHaveBeenCalledExactlyOnceWith({
      type: 'TEST_EXPOSITION_REALISE',
      donnees: {
        typeOrganisation: 'tpe-pme-eti',
        secteur: 'sante',
        facteursAggravant: ['reputation', 'geo'],
        idResultatTest: 'id-resultat-test',
      },
      date: Temporal.Instant.from('2025-03-10T00:00:00Z'),
    });
  });
});
