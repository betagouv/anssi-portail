import * as Sentry from '@sentry/node';
import { ErrorRequestHandler } from 'express';

import { Rapporteur } from '@metier/rapporteur.js';

import { AdaptateurEnvironnement } from './adaptateurEnvironnement.js';

export const initialiseSentry = (environnement: AdaptateurEnvironnement) => {
  const config = environnement.sentry;
  Sentry.init({
    dsn: config.dsn(),
    environment: config.environnement(),
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: {
        request: { deny: ['forwarded', '-ip', 'remote-', 'via', '-user'] },
        response: { deny: ['forwarded', '-ip', 'remote-', 'via', '-user'] },
      },
      httpBodies: [],
      urlQueryParams: { deny: ['forwarded', '-ip', 'remote-', 'via', '-user'] },
      genAI: { inputs: false, outputs: false },
      databaseQueryData: false,
      queues: false,
      graphQL: { document: false, variables: false },
    },
    integrations: [Sentry.expressIntegration({ shouldHandleError: false })],
  });
  Sentry.setTag('msc-source', 'backend');
};

export const rapporteurSentry: Rapporteur = {
  erreur: (erreur, message) => {
    Sentry.captureException(erreur, message === undefined ? undefined : { extra: { contexte: message } });
  },
};

type ErreurExpress = {
  status?: number | string;
  statusCode?: number | string;
  status_code?: number | string;
  output?: { statusCode?: number | string };
};

export const controleurErreursSentry: ErrorRequestHandler = (erreur: ErreurExpress, _requete, _reponse, suite) => {
  const statut = erreur.status || erreur.statusCode || erreur.status_code || erreur.output?.statusCode || 500;
  if (Number.parseInt(String(statut), 10) >= 500) {
    Sentry.captureException(erreur, { mechanism: { type: 'auto.middleware.express', handled: false } });
  }
  suite(erreur);
};
