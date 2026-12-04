import type { ServerResponse } from 'node:http';
import cookieSession from 'cookie-session';

import type { AdaptateurEnvironnement } from '@infra/adaptateurEnvironnement.js';

import type { MiddlewareNode, RequêteMSC } from './msc/requete.js';

export const chargeSession = (environnement: AdaptateurEnvironnement) => {
  const production = environnement.nodeEnv() !== 'developpement';
  return cookieSession({
    name: 'session',
    sameSite: true,
    secret: environnement.secrets.cookie(),
    secure: production,
    signed: production,
  }) as unknown as MiddlewareNode;
};

export const detruisSession = (requête: RequêteMSC, réponse: ServerResponse) => {
  réponse.appendHeader('Set-Cookie', 'session=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT');
  requête.session = null;
};
