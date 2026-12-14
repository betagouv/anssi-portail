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

export abstract class ÉvaluateurRéponseMiniTest<T extends RésultatTest> {
  évalue = async ({
    busÉvénements,
    idCorrélation,
    utilisateur,
    score,
  }: {
    busÉvénements: BusEvenements;
    idCorrélation: string;
    utilisateur?: Utilisateur;
    score?: string;
  }) => {
    const événementRéponseSoumise = await this.événementRéponseSoumise(idCorrélation, utilisateur);
    if (événementRéponseSoumise) {
      await busÉvénements.publie(événementRéponseSoumise);
    }

    if (this.testFini()) {
      if (utilisateur) {
        await this.entrepôt().ajoute(this.créeRésultatTest(utilisateur, score));
      }

      await busÉvénements.publie(await this.événementTestTerminé(idCorrélation, utilisateur));
    }
  };

  protected abstract événementTestTerminé(
    idCorrélation: string,
    utilisateur: Utilisateur | undefined
  ): Promise<EvenementDuBus>;

  protected async événementRéponseSoumise(
    _idCorrélation: string,
    _utilisateur: Utilisateur | undefined
  ): Promise<EvenementDuBus | undefined> {
    return undefined;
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

  protected abstract créeRésultatTest(utilisateur: Utilisateur, score?: string): T;
}
