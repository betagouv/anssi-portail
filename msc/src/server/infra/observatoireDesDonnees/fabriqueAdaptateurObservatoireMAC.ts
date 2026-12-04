import Knex from 'knex';

import { AdaptateurEnvironnement } from '../adaptateurEnvironnement.js';
import { AdaptateurObservatoireMAC } from './adaptateurObservatoireMAC.js';
import { AdaptateurObservatoireMACMemoire } from './adaptateurObservatoireMACMemoire.js';
import { AdaptateurObservatoireMACPostgres } from './adaptateurObservatoireMACPostgres.js';

const POOL_CONNEXION_MAX = 5;

export const fabriqueAdaptateurObservatoireMAC = (
  adaptateurEnvironnement: AdaptateurEnvironnement
): AdaptateurObservatoireMAC => {
  const urlServeur = adaptateurEnvironnement.observatoire.urlServeur();
  if (!urlServeur) return new AdaptateurObservatoireMACMemoire();

  return new AdaptateurObservatoireMACPostgres(
    Knex({ client: 'pg', connection: urlServeur, pool: { min: 0, max: POOL_CONNEXION_MAX } })
  );
};
