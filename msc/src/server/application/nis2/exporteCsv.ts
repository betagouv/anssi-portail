import { createObjectCsvStringifier } from 'csv-writer';

import type { Exigence, Langue } from '@metier/nis2/exigence.js';

import { StrategieExportCsvUneLigneParExigence } from './strategieExportCsvUneLigneParExigence.js';

export const exporteCsv = (exigences: Exigence[], langue: Langue) => {
  const stratégie = new StrategieExportCsvUneLigneParExigence();
  const exportCsv = createObjectCsvStringifier({
    header: stratégie.entetes(exigences),
    alwaysQuote: true,
    fieldDelimiter: ';',
  });
  return '\uFEFF' + exportCsv.getHeaderString() + exportCsv.stringifyRecords(stratégie.lignes(exigences, langue));
};
