import { ÉvaluateurRéponseMiniTest, ParamètresÉvaluation } from '@metier/mini-tests/mini-test.js';
import { EntrepôtRésultatTest } from '@metier/mini-tests/resultat-test/entrepotResultatTest.js';
import { ProprieteTestRevendiquee } from '@bus/evenements/proprieteTestRevendiquee.js';
import { TestRealise } from '@bus/evenements/testRealise.js';
import { AdaptateurRechercheEntreprise } from '@infra/adaptateurRechercheEntreprise.js';

import { Utilisateur } from '../../utilisateur.js';
import { EntrepôtRésultatTestMaturité } from './entrepotResultatTestMaturite.js';
import { DonnéesTestMaturité, RésultatTestMaturité } from './resultatTestMaturite.js';

export class ÉvaluateurRéponseMaturité extends ÉvaluateurRéponseMiniTest<RésultatTestMaturité> {
  constructor(
    private readonly donnéesTest: DonnéesTestMaturité,
    private readonly entrepôtRésultatTestMaturité: EntrepôtRésultatTestMaturité,
    private readonly adaptateurRechercheEntreprise: AdaptateurRechercheEntreprise
  ) {
    super();
  }

  async évalue(paramètres: ParamètresÉvaluation): Promise<RésultatTestMaturité> {
    return this.résultatObligatoire(await super.évalue(paramètres));
  }

  protected doitEntreposerLeRésultat() {
    return true;
  }

  protected async créeRésultatTest(utilisateur: Utilisateur | undefined) {
    const résultat = new RésultatTestMaturité(this.donnéesTest);
    if (utilisateur) {
      await résultat.revendiquePropriete(utilisateur, this.adaptateurRechercheEntreprise);
    }
    return résultat;
  }

  protected entrepôt(): EntrepôtRésultatTest<RésultatTestMaturité> {
    return this.entrepôtRésultatTestMaturité;
  }

  protected async événementTestTerminé(
    _utilisateur: Utilisateur | undefined,
    résultat: RésultatTestMaturité | undefined
  ) {
    const { region, secteur, tailleOrganisation, id } = this.résultatObligatoire(résultat);
    return new TestRealise({
      region,
      secteur,
      tailleOrganisation,
      reponses: this.donnéesTest.reponses,
      codeSessionGroupe: this.donnéesTest.codeSessionGroupe,
      idResultatTest: id,
    });
  }

  protected async événementRevendication(
    utilisateur: Utilisateur | undefined,
    résultat: RésultatTestMaturité | undefined
  ) {
    if (!utilisateur) {
      return undefined;
    }
    return new ProprieteTestRevendiquee({ idResultatTest: this.résultatObligatoire(résultat).id, utilisateur });
  }

  protected testFini() {
    return true;
  }

  private résultatObligatoire(résultat: RésultatTestMaturité | undefined) {
    if (!résultat) {
      throw new Error('le test de maturité doit toujours produire un résultat');
    }
    return résultat;
  }
}
