import { loadWorkbook } from '@office-kit/xlsx/io';
import { fromBuffer } from '@office-kit/xlsx/node';
import { getSheetByIndex } from '@office-kit/xlsx/workbook';
import { fauxFournisseurDeChemin } from '#tests/support/fauxObjets';
import { fabriqueAdaptateurHorloge } from '#tests/support/infra/adaptateurHorlogePourLesTests';
import { describe, expect, it } from 'vitest';

import { ServiceModèleInventaireDesComposantsObsolètes } from '@infra/outils/modele-inventaire-composants-obsoletes/serviceModeleInventaireComposantsObsoletes.js';

describe("Le service du modèle d'inventaire des composants obsolètes", () => {
  const fauxAdaptateurHorloge = fabriqueAdaptateurHorloge('2018-11-17');
  const récupèreModèleExcel = async () => {
    const service = new ServiceModèleInventaireDesComposantsObsolètes(fauxFournisseurDeChemin, fauxAdaptateurHorloge);

    const wb = await loadWorkbook(fromBuffer(await service.génèreModèle()));
    const feuille = getSheetByIndex(wb, 0);
    if (!feuille) {
      throw Error('Feuille non définie !');
    }
    return feuille;
  };

  it('change le nom de la feuille', async () => {
    const feuille = await récupèreModèleExcel();

    expect(feuille.title).toBe('Version du 17-11-2018');
  });
});
