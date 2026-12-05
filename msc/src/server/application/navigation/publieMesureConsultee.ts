import { IdMesure } from '@metier/mesure.js';
import type { BusEvenements } from '@bus/busEvenements.js';
import { MesureConsultee } from '@bus/evenements/mesureConsultee.js';

import type { GestionnaireRequêtesComplémentaires } from './navigationConnectee.js';

export const fabriquePublieMesureConsultée =
  ({ busEvenements }: { busEvenements: BusEvenements }): GestionnaireRequêtesComplémentaires['publieMesureConsultée'] =>
  async (id, utilisateur) => {
    if (new IdMesure(id).estValide() && utilisateur.email) {
      await busEvenements.publie(new MesureConsultee(utilisateur.email, id, utilisateur.parcoursActuel() ?? undefined));
    }
  };
