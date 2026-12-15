import { FacteurAggravant, Secteur, TypeOrganisation } from '@metier/mini-tests/exposition/exposition.js';
import { ÉvaluateurRéponseMiniTest, ParamètresÉvaluation } from '@metier/mini-tests/mini-test.js';
import { EntrepôtRésultatTest } from '@metier/mini-tests/resultat-test/entrepotResultatTest.js';
import { TestExpositionRéalisé } from '@bus/evenements/TestExpositionRealise.js';

import { Utilisateur } from '../../utilisateur.js';
import { EntrepôtRésultatTestExposition } from './entrepotResultatTestExposition.js';
import { RésultatTestExposition } from './resultatTestExposition.js';

export class ÉvaluateurRéponseExposition extends ÉvaluateurRéponseMiniTest<RésultatTestExposition> {
  constructor(
    private readonly typeOrganisation: TypeOrganisation,
    private readonly secteur: Secteur | undefined,
    private readonly facteursAggravant: FacteurAggravant[],
    private readonly entrepôtRésultatTestExposition: EntrepôtRésultatTestExposition
  ) {
    super();
  }

  async évalue(paramètres: ParamètresÉvaluation): Promise<RésultatTestExposition> {
    const résultat = await super.évalue(paramètres);
    if (!résultat) {
      throw new Error("le test d'exposition doit toujours produire un résultat");
    }
    return résultat;
  }

  protected async événementTestTerminé(utilisateur: Utilisateur | undefined, résultat: RésultatTestExposition) {
    const { email, codeRegion, codeSecteur, codeTrancheEffectif } = await this.informationsUtilisateur(utilisateur);

    return new TestExpositionRéalisé(
      this.typeOrganisation,
      this.secteur,
      this.facteursAggravant,
      résultat.id,
      email,
      codeRegion,
      codeSecteur,
      codeTrancheEffectif
    );
  }

  protected créeRésultatTest(utilisateur: Utilisateur | undefined) {
    return new RésultatTestExposition({ utilisateur });
  }

  protected entrepôt(): EntrepôtRésultatTest<RésultatTestExposition> {
    return this.entrepôtRésultatTestExposition;
  }

  protected testFini() {
    return true;
  }
}
