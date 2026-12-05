import { opérationsMaturité } from '#server/application/mini-tests/maturite';
import {
  ConstructeurRésultatTestMaturité,
  unRésultatDeTestDeMaturité,
} from '#tests/support/constructeurs/constructeurResultatTestMaturite';
import { configurationDeTestDuServeur, fauxAdaptateurRechercheEntreprise } from '#tests/support/fauxObjets';
import { ResultatTestMaturiteCreateur } from '#tests/support/metier/mini-tests/maturite-cyber/ResultatTestMaturiteCreateur';
import { jeanneDupont } from '#tests/support/objetsPretsALEmploi';
import { EntrepôtRésultatTestMaturitéMémoire } from '#tests/support/persistance/entrepotResultatTestMaturiteMemoire';
import { beforeEach, describe, expect, it } from 'vitest';

import { RésultatTestMaturité } from '@metier/mini-tests/maturite-cyber/resultatTestMaturite.js';
import { CodeRégion } from '@metier/referentielRegions.js';
import { CodeSecteur } from '@metier/referentielSecteurs.js';
import { CodeTrancheEffectif } from '@metier/referentielTranchesEffectifEtablissement.js';
import { AdaptateurRechercheEntreprise } from '@infra/adaptateurRechercheEntreprise.js';

describe('Le dernier résultat du test de maturité', () => {
  let dernierRésultat: ReturnType<typeof opérationsMaturité>['dernierRésultat'];
  let entrepôtRésultatTestMaturité: EntrepôtRésultatTestMaturitéMémoire;
  let adaptateurRechercheEntreprise: AdaptateurRechercheEntreprise;

  beforeEach(() => {
    entrepôtRésultatTestMaturité = new EntrepôtRésultatTestMaturitéMémoire();
    adaptateurRechercheEntreprise = {
      ...fauxAdaptateurRechercheEntreprise,
    };
    ({ dernierRésultat } = opérationsMaturité({
      ...configurationDeTestDuServeur,
      adaptateurRechercheEntreprise,
      entrepôtRésultatTestMaturité,
    }));
  });

  async function ajouteRésultatDeTestPourJeanne(constructeurFournis?: ConstructeurRésultatTestMaturité) {
    const constructeur = constructeurFournis ?? unRésultatDeTestDeMaturité();
    const résultatDeJeanne = await constructeur.pour(jeanneDupont).construis();
    await entrepôtRésultatTestMaturité.ajoute(résultatDeJeanne);
    return résultatDeJeanne;
  }

  it('renvoie les réponses du dernier test de l’utilisateur', async () => {
    await ajouteRésultatDeTestPourJeanne();

    const résultat = await dernierRésultat(jeanneDupont);

    expect(résultat!.reponses).toEqual({
      'prise-en-compte-risque': 2,
      pilotage: 3,
      budget: 5,
      'ressources-humaines': 3,
      'adoption-solutions': 2,
      posture: 3,
    });
  });

  it('renvoie la date de réalisation du test', async () => {
    await ajouteRésultatDeTestPourJeanne(unRésultatDeTestDeMaturité().avecDateRéalisation(new Date(2025, 5, 11)));

    const résultat = await dernierRésultat(jeanneDupont);

    expect(résultat?.dateRealisation).toEqual(new Date(2025, 5, 11));
  });

  it("ne renvoie aucun résultat lorsque l'utilisateur n'a pas de test", async () => {
    const résultat = await dernierRésultat(jeanneDupont);

    expect(résultat).toBeUndefined();
  });

  it('renvoie le niveau du test', async () => {
    await new ResultatTestMaturiteCreateur()
      .deNiveau('insuffisant')
      .pour(jeanneDupont)
      .dansEntrepot(entrepôtRésultatTestMaturité)
      .cree();

    const résultat = await dernierRésultat(jeanneDupont);

    expect(résultat!.idNiveau).toBe('insuffisant');
  });

  describe('concernant les informations de mon organisation', () => {
    let codeTrancheEffectifRenvoyeParRechercheEntreprise: CodeTrancheEffectif | undefined;
    let codeSecteurRenvoyeParRechercheEntreprise: CodeSecteur | undefined;
    let codeRegionRenvoyeParRechercheEntreprise: CodeRégion | undefined;
    let resultatTestMaturite: RésultatTestMaturité;

    beforeEach(async () => {
      codeTrancheEffectifRenvoyeParRechercheEntreprise = '11';
      codeSecteurRenvoyeParRechercheEntreprise = undefined;
      codeRegionRenvoyeParRechercheEntreprise = 'FR-971';
      resultatTestMaturite = await ajouteRésultatDeTestPourJeanne();
      adaptateurRechercheEntreprise.rechercheOrganisation = async (terme) => {
        return terme === '13000766900018'
          ? {
              departement: 'Nord',
              nom: 'Friterie',
              siret: '13000766900018',
              codeTrancheEffectif: codeTrancheEffectifRenvoyeParRechercheEntreprise,
              codeSecteur: codeSecteurRenvoyeParRechercheEntreprise,
              codeRegion: codeRegionRenvoyeParRechercheEntreprise,
              estCollectivite: false,
              estAssociation: false,
              codeActivite: '62.01Z',
            }
          : undefined;
      };
    });

    it('renvoie les détails', async () => {
      codeTrancheEffectifRenvoyeParRechercheEntreprise = '21';
      codeSecteurRenvoyeParRechercheEntreprise = 'U';
      codeRegionRenvoyeParRechercheEntreprise = 'FR-HDF';

      const résultat = await dernierRésultat(jeanneDupont);

      expect(résultat!.organisation).toEqual({
        trancheEffectif: { code: '21', libelle: '50 à 99 salariés' },
        secteur: { code: 'U', libelle: 'Activités extra-territoriales' },
        region: { code: 'FR-HDF', libelle: 'Hauts-de-France' },
      });
    });

    describe('en cas d’absence de données dans l’API', () => {
      it("reste robuste lorsque la tranche d'effectif n'est pas définie", async () => {
        codeTrancheEffectifRenvoyeParRechercheEntreprise = undefined;
        resultatTestMaturite.tailleOrganisation = undefined;

        const résultat = await dernierRésultat(jeanneDupont);

        expect(résultat!.organisation!.trancheEffectif).toBeUndefined();
      });

      it("reste robuste lorsque la région n'est pas définie", async () => {
        codeRegionRenvoyeParRechercheEntreprise = undefined;
        resultatTestMaturite.region = undefined;

        const résultat = await dernierRésultat(jeanneDupont);

        expect(résultat!.organisation!.region).toBeUndefined();
      });

      it("reste robuste lorsque le secteur n'est pas défini", async () => {
        codeSecteurRenvoyeParRechercheEntreprise = undefined;
        resultatTestMaturite.secteur = undefined;

        const résultat = await dernierRésultat(jeanneDupont);

        expect(résultat!.organisation!.secteur).toBeUndefined();
      });

      it('utilise la région du test', async () => {
        codeRegionRenvoyeParRechercheEntreprise = undefined;
        resultatTestMaturite.region = 'FR-ARA';

        const résultat = await dernierRésultat(jeanneDupont);

        expect(résultat!.organisation!.region!.code).toBe('FR-ARA');
      });

      it('utilise la tranche d’effectif du test', async () => {
        codeTrancheEffectifRenvoyeParRechercheEntreprise = undefined;
        resultatTestMaturite.tailleOrganisation = '53';

        const résultat = await dernierRésultat(jeanneDupont);

        expect(résultat!.organisation!.trancheEffectif!.code).toBe('53');
      });

      it('utilise le secteur du test', async () => {
        codeSecteurRenvoyeParRechercheEntreprise = undefined;
        resultatTestMaturite.secteur = 'B';

        const résultat = await dernierRésultat(jeanneDupont);

        expect(résultat!.organisation!.secteur!.code).toBe('B');
      });
    });
  });

  describe("en cas de réponse incorrecte de l'API", () => {
    it('sans données de test préalables', async () => {
      const résultat = await ajouteRésultatDeTestPourJeanne();
      résultat.region = undefined;
      résultat.secteur = undefined;
      résultat.tailleOrganisation = undefined;
      adaptateurRechercheEntreprise.rechercheOrganisation = async () => undefined;

      const dernier = await dernierRésultat(jeanneDupont);

      expect(dernier!.organisation).toBeUndefined();
    });

    it('avec données de test préalables', async () => {
      await ajouteRésultatDeTestPourJeanne(
        unRésultatDeTestDeMaturité().avecRégion('FR-20R').avecSecteur('C').avecTailleOrganisation('12')
      );
      adaptateurRechercheEntreprise.rechercheOrganisation = async () => undefined;

      const dernier = await dernierRésultat(jeanneDupont);

      expect(dernier!.organisation!.region!.code).toBe('FR-20R');
      expect(dernier!.organisation!.secteur!.code).toBe('C');
      expect(dernier!.organisation!.trancheEffectif!.code).toBe('12');
    });
  });

  it('ne renvoie aucun résultat sans utilisateur connecté', async () => {
    await ajouteRésultatDeTestPourJeanne();
    expect(await dernierRésultat()).toBeUndefined();
  });
});
