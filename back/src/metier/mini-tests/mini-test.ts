import { EntrepôtRésultatTest } from '@metier/mini-tests/resultat-test/entrepotResultatTest.js';
import { RésultatTest } from '@metier/mini-tests/resultat-test/resultatTest.js';
import { CodeRégion } from '@metier/referentielRegions.js';
import { CodeSecteur } from '@metier/referentielSecteurs.js';
import { CodeTrancheEffectif } from '@metier/referentielTranchesEffectifEtablissement.js';
import { Utilisateur } from '@metier/utilisateur.js';
import { BusEvenements, EvenementDuBus } from '@bus/busEvenements.js';

const miniTest = ['test-maturité', 'vrai-faux', 'exposition', 'reflexes-cyber', 'hameconnage'] as const;
export type MiniTest = (typeof miniTest)[number];

export const estMiniTest = (valeur: unknown): valeur is MiniTest => {
  return typeof valeur === 'string' && miniTest.includes(valeur as MiniTest);
};

export type ParamètresÉvaluation = {
  busÉvénements: BusEvenements;
  utilisateur?: Utilisateur;
  score?: string;
};

export abstract class ÉvaluateurRéponseMiniTest<T extends RésultatTest> {
  async évalue({ busÉvénements, utilisateur, score }: ParamètresÉvaluation): Promise<T | undefined> {
    const événementRéponseSoumise = await this.événementRéponseSoumise(utilisateur);
    if (événementRéponseSoumise) {
      await busÉvénements.publie(événementRéponseSoumise);
    }

    if (!this.testFini()) {
      return undefined;
    }

    let résultat: T | undefined;
    if (this.doitEntreposerLeRésultat(utilisateur)) {
      résultat = await this.créeRésultatTest(utilisateur, score);
      await this.entrepôt().ajoute(résultat);
    }

    await busÉvénements.publie(await this.événementTestTerminé(utilisateur, résultat));

    const événementRevendication = await this.événementRevendication(utilisateur, résultat);
    if (événementRevendication) {
      await busÉvénements.publie(événementRevendication);
    }

    return résultat;
  }

  protected abstract événementTestTerminé(
    utilisateur: Utilisateur | undefined,
    résultat: T | undefined
  ): Promise<EvenementDuBus>;

  protected async événementRéponseSoumise(_utilisateur: Utilisateur | undefined): Promise<EvenementDuBus | undefined> {
    return undefined;
  }

  protected async événementRevendication(
    _utilisateur: Utilisateur | undefined,
    _résultat: T | undefined
  ): Promise<EvenementDuBus | undefined> {
    return undefined;
  }

  protected doitEntreposerLeRésultat(utilisateur: Utilisateur | undefined): boolean {
    return utilisateur !== undefined;
  }

  protected async informationsUtilisateur(utilisateur: Utilisateur | undefined) {
    let email: string | undefined;
    let codeRegion: CodeRégion | undefined;
    let codeSecteur: CodeSecteur | undefined;
    let codeTrancheEffectif: CodeTrancheEffectif | undefined;

    if (utilisateur) {
      email = utilisateur.email;
      codeRegion = await utilisateur.codeRegion();
      codeSecteur = await utilisateur.codeSecteur();
      codeTrancheEffectif = await utilisateur.codeTrancheEffectif();
    }
    return { email, codeRegion, codeSecteur, codeTrancheEffectif };
  }

  protected abstract testFini(): boolean;

  protected abstract entrepôt(): EntrepôtRésultatTest<T>;

  protected abstract créeRésultatTest(utilisateur: Utilisateur | undefined, score?: string): T | Promise<T>;
}
