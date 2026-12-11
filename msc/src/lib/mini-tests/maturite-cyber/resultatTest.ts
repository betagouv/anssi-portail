import axios from '@anssi-portail/axios';

import { niveauxMaturite } from '$lib/niveaux-maturite/NiveauxMaturite.donnees';
import type { Serie } from '$lib/ui/graphiques/Serie';

import type { RepartitionResultatsTestPourUnNiveau } from './ResultatsTest.type';

const cleStockageLocal = 'idTestMaturite';

const revendicationsEnCours = new Map<string, Promise<void>>();

export const verifieResultatTestARevendiquer = async (aprèsRevendication?: () => Promise<void>) => {
  const idTestMaturite = localStorage.getItem(cleStockageLocal);
  if (!idTestMaturite) return;
  const enCours = revendicationsEnCours.get(idTestMaturite);
  if (enCours) return enCours;

  const revendication = axios
    .put(`/api/resultats-test/${idTestMaturite}`, {})
    .then(() => {
      if (localStorage.getItem(cleStockageLocal) === idTestMaturite) localStorage.removeItem(cleStockageLocal);
      return aprèsRevendication?.();
    })
    .finally(() => revendicationsEnCours.delete(idTestMaturite));
  revendicationsEnCours.set(idTestMaturite, revendication);
  return revendication;
};

export function enregistreIdResultatTestPourRevendication(id: string) {
  localStorage.setItem(cleStockageLocal, id);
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
