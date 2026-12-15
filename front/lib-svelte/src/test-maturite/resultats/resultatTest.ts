import axios from 'axios';

import { niveauxMaturite } from '@niveaux-maturite/NiveauxMaturite.donnees';

import type { Serie } from '../graphiques/Serie';
import type { RepartitionResultatsTestPourUnNiveau } from './ResultatsTest.type';

export type TypeTestRevendicable = 'test-maturité' | 'vrai-faux' | 'exposition' | 'reflexes-cyber' | 'hameconnage';

const typesTestRevendicables: TypeTestRevendicable[] = [
  'test-maturité',
  'vrai-faux',
  'exposition',
  'reflexes-cyber',
  'hameconnage',
];

const cleStockageLocal = (typeTest: TypeTestRevendicable) =>
  typeTest === 'test-maturité' ? 'idTestMaturite' : `idTestRevendication-${typeTest}`;

export const verifieResultatTestARevendiquer = async () => {
  for (const typeTest of typesTestRevendicables) {
    const cle = cleStockageLocal(typeTest);
    const id = localStorage.getItem(cle);
    if (!id) continue;
    try {
      await axios.put(`/api/mini-tests/${typeTest}/resultats/${encodeURIComponent(id)}`, {});
      localStorage.removeItem(cle);
    } catch {
      // La clé est conservée pour une nouvelle tentative, sans empêcher la revendication des autres tests.
    }
  }
};

export function enregistreIdResultatTestPourRevendication(id: string, typeTest: TypeTestRevendicable) {
  localStorage.setItem(cleStockageLocal(typeTest), id);
}

export function construisSerie({
  repartitions,
  mode = 'absolu',
}: {
  repartitions: RepartitionResultatsTestPourUnNiveau[];
  mode?: 'absolu' | 'ratio';
}): Serie {
  return niveauxMaturite.map((niveau) => {
    const repartition = repartitions.find((repartition) => repartition.id === niveau.id);

    const valeur = {
      absolu: repartition?.totalNombreTests ?? 0,
      ratio: (repartition?.ratio ?? 0) * 100,
    };
    return {
      libelle: niveau.label,
      valeur: valeur[mode],
    };
  });
}
