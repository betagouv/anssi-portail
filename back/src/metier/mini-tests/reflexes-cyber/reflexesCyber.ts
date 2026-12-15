import { ÉvaluateurRéponseMiniTest } from '@metier/mini-tests/mini-test.js';
import { EntrepôtRésultatTest } from '@metier/mini-tests/resultat-test/entrepotResultatTest.js';
import { SimulationRéflexesCyberRéponseSoumise } from '@bus/evenements/simulationReflexesCyberReponseSoumise.js';
import { SimulationRéflexesCyberTerminé } from '@bus/evenements/simulationReflexesCyberTermine.js';

import { Utilisateur } from '../../utilisateur.js';
import { EntrepôtRésultatTestRéflexesCyber } from './entrepotResultatTestReflexesCyber.js';
import { RésultatTestRéflexesCyber } from './resultatTestReflexesCyber.js';

export type Scénario = 'entreprise' | 'collectivité';
export type Rôle = 'direction' | 'si' | 'communication' | 'juridique' | 'rh' | 'relations';
export type Réflexe = 'bon' | 'mauvais' | 'aucun';

export class ÉvaluateurRéponseRéflexesCyber extends ÉvaluateurRéponseMiniTest<RésultatTestRéflexesCyber> {
  private readonly NUMÉRO_ÉVÉNEMENT_FIN_SIMULATION = 6;

  constructor(
    private numéroÉvènement: number,
    private idScénario: Scénario,
    private idRôle: Rôle,
    private réflexe: Réflexe,
    private readonly idCorrélation: string,
    private entrepôtRésultatTestRéflexesCyber: EntrepôtRésultatTestRéflexesCyber
  ) {
    super();
  }
  protected async événementTestTerminé(utilisateur: Utilisateur | undefined, résultat: RésultatTestRéflexesCyber) {
    const informationsUtilisateurs = await this.informationsUtilisateur(utilisateur);

    return new SimulationRéflexesCyberTerminé({
      idCorrélation: this.idCorrélation,
      idScénario: this.idScénario,
      idRôle: this.idRôle,
      idResultatTest: résultat.id,
      ...informationsUtilisateurs,
    });
  }

  protected créeRésultatTest(utilisateur: Utilisateur | undefined, score: string) {
    return new RésultatTestRéflexesCyber({
      utilisateur,
      score,
    });
  }

  protected entrepôt(): EntrepôtRésultatTest<RésultatTestRéflexesCyber> {
    return this.entrepôtRésultatTestRéflexesCyber;
  }

  protected async événementRéponseSoumise(utilisateur: Utilisateur | undefined) {
    const informationsUtilisateurs = await this.informationsUtilisateur(utilisateur);
    return new SimulationRéflexesCyberRéponseSoumise({
      idCorrélation: this.idCorrélation,
      idScénario: this.idScénario,
      idRôle: this.idRôle,
      numéroÉvènement: this.numéroÉvènement,
      réflexe: this.réflexe,
      ...informationsUtilisateurs,
    });
  }

  protected testFini() {
    return this.numéroÉvènement === this.NUMÉRO_ÉVÉNEMENT_FIN_SIMULATION;
  }
}
