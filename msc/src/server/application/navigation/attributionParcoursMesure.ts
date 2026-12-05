import type { EntrepotMesure } from '@metier/entrepotMesure.js';
import type { EntrepôtModule } from '@metier/EntrepotModule.js';
import { IdMesure } from '@metier/mesure.js';

import type { GestionnaireRequêtesComplémentaires } from './navigationConnectee.js';

export const fabriqueAttributionParcoursMesure =
  ({
    entrepotMesure,
    entrepôtModule,
    attributionParcours,
  }: {
    entrepotMesure: EntrepotMesure;
    entrepôtModule: EntrepôtModule;
    attributionParcours: GestionnaireRequêtesComplémentaires['attributionParcours'];
  }): GestionnaireRequêtesComplémentaires['attributionParcoursMesure'] =>
  async (id, url, utilisateur) => {
    if (!new IdMesure(id).estValide()) return;
    const mesure = await entrepotMesure.parId(id);
    if (!mesure) return;

    const module = await entrepôtModule.pourLaMesure(mesure);
    return attributionParcours(module.estCyberdépart() ? 'allégé' : 'complet')(url, utilisateur);
  };
