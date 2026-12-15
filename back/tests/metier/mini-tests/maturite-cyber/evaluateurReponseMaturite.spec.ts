import { beforeEach, describe, expect, it } from 'vitest';

import { ÉvaluateurRéponseMaturité } from '@metier/mini-tests/maturite-cyber/evaluateurReponseMaturite.js';
import { DonnéesTestMaturité } from '@metier/mini-tests/maturite-cyber/resultatTestMaturite.js';
import { ProprieteTestRevendiquee } from '@bus/evenements/proprieteTestRevendiquee.js';
import { TestRealise } from '@bus/evenements/testRealise.js';
import { AdaptateurRechercheEntreprise } from '@infra/adaptateurRechercheEntreprise.js';

import { fauxAdaptateurRechercheEntreprise, fauxRapporteur } from '../../../api/fauxObjets.js';
import { jeanneDupont } from '../../../api/objetsPretsALEmploi.js';
import { fabriqueBusPourLesTests, MockBusEvenement } from '../../../bus/busPourLesTests.js';
import { EntrepôtRésultatTestMaturitéMémoire } from '../../../persistance/entrepotResultatTestMaturiteMemoire.js';

const REGEX_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[089ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe('Un évaluateur de réponse maturité', () => {
  let entrepôtRésultatTestMaturité: EntrepôtRésultatTestMaturitéMémoire;
  let busÉvénements: MockBusEvenement;

  const reponses = {
    'prise-en-compte-risque': 2,
    pilotage: 3,
    budget: 5,
    'ressources-humaines': 3,
    'adoption-solutions': 2,
    posture: 3,
  };

  beforeEach(() => {
    entrepôtRésultatTestMaturité = new EntrepôtRésultatTestMaturitéMémoire();
    busÉvénements = fabriqueBusPourLesTests(fauxRapporteur);
  });

  const évalue = async ({
    utilisateur,
    donnéesOrganisation = {
      region: 'FR-NOR',
      secteur: 'J',
      tailleOrganisation: '51',
    } satisfies Partial<DonnéesTestMaturité>,
    codeSessionGroupe,
    adaptateurRechercheEntreprise = fauxAdaptateurRechercheEntreprise,
  }: {
    utilisateur?: typeof jeanneDupont;
    donnéesOrganisation?: Partial<DonnéesTestMaturité>;
    codeSessionGroupe?: string;
    adaptateurRechercheEntreprise?: AdaptateurRechercheEntreprise;
  } = {}) => {
    const évaluateur = new ÉvaluateurRéponseMaturité(
      {
        region: undefined,
        secteur: undefined,
        tailleOrganisation: undefined,
        ...donnéesOrganisation,
        reponses,
        codeSessionGroupe,
      },
      entrepôtRésultatTestMaturité,
      adaptateurRechercheEntreprise
    );
    return évaluateur.évalue({ busÉvénements, utilisateur });
  };

  describe('quel que soit l’utilisateur', () => {
    it('retourne le résultat entreposé', async () => {
      const résultat = await évalue();

      expect(résultat.id).toMatch(REGEX_UUID);
      expect(await entrepôtRésultatTestMaturité.parId(résultat.id)).toEqual(résultat);
    });

    it('publie l’événement de réalisation du test avec les réponses et l’organisation', async () => {
      const résultat = await évalue();

      expect(busÉvénements.recupereEvenement(TestRealise)).toEqual({
        region: 'FR-NOR',
        secteur: 'J',
        tailleOrganisation: '51',
        reponses,
        codeSessionGroupe: undefined,
        idResultatTest: résultat.id,
      });
    });

    it('publie le code de session de groupe dans l’événement de réalisation du test', async () => {
      await évalue({ codeSessionGroupe: 'ABC2ED' });

      expect(busÉvénements.recupereEvenement(TestRealise)?.codeSessionGroupe).toBe('ABC2ED');
    });
  });

  describe('pour un utilisateur anonyme', () => {
    it('entrepose le résultat sans utilisateur', async () => {
      await évalue();

      expect(await entrepôtRésultatTestMaturité.taille()).toBe(1);
      expect((await entrepôtRésultatTestMaturité.tous())[0].utilisateur).toBeUndefined();
    });

    it('ne publie pas d’événement de revendication de la propriété', async () => {
      await évalue();

      expect(busÉvénements.naPasRecuDEvenement(ProprieteTestRevendiquee)).toBeTruthy();
    });

    it('n’enrichit pas les informations d’organisation', async () => {
      await évalue({ donnéesOrganisation: {} });

      expect(busÉvénements.recupereEvenement(TestRealise)).toMatchObject({
        region: undefined,
        secteur: undefined,
        tailleOrganisation: undefined,
      });
    });
  });

  describe('pour un utilisateur connecté', () => {
    it('entrepose le résultat avec l’utilisateur', async () => {
      await évalue({ utilisateur: jeanneDupont });

      const résultat = await entrepôtRésultatTestMaturité.dernierPourUtilisateur(jeanneDupont);
      expect(résultat?.utilisateur).toBe(jeanneDupont);
      expect(résultat?.reponses).toEqual(reponses);
    });

    it('publie l’événement de revendication de la propriété après celui de réalisation du test', async () => {
      const résultat = await évalue({ utilisateur: jeanneDupont });

      const événement = busÉvénements.recupereEvenement(ProprieteTestRevendiquee);
      expect(événement?.utilisateur).toBe(jeanneDupont);
      expect(événement?.idResultatTest).toBe(résultat.id);
    });

    describe('sans informations d’organisation renseignées', () => {
      it('récupère les informations d’organisation et les entrepose', async () => {
        await évalue({ utilisateur: jeanneDupont, donnéesOrganisation: {} });

        const résultat = await entrepôtRésultatTestMaturité.dernierPourUtilisateur(jeanneDupont);
        expect(résultat?.region).toBe('FR-971');
        expect(résultat?.secteur).toBe('A');
        expect(résultat?.tailleOrganisation).toBe('11');
      });

      it('récupère les informations d’organisation et les publie dans l’événement de réalisation du test', async () => {
        await évalue({ utilisateur: jeanneDupont, donnéesOrganisation: {} });

        const événement = busÉvénements.recupereEvenement(TestRealise);
        expect(événement?.region).toBe('FR-971');
        expect(événement?.secteur).toBe('A');
        expect(événement?.tailleOrganisation).toBe('11');
      });
    });
  });
});
