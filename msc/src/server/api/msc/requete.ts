import type { IncomingMessage, ServerResponse } from 'node:http';
import type { TLSSocket } from 'node:tls';

import type { ContexteMSC } from '@anssi-portail/msc/contexte';

type Session = {
  email?: string;
  token?: string;
  connexionAvecMFA?: boolean;
  AgentConnectIdToken?: string;
};

export type RequêteMSC = IncomingMessage & {
  protocol?: 'http' | 'https';
  session?: Session | null;
  msc?: ContexteMSC;
};

export type MiddlewareNode = (requête: RequêteMSC, réponse: ServerResponse, suite: (erreur?: unknown) => void) => void;

export const détermineProtocole = (requête: IncomingMessage, proxiesDeConfiance: number) => {
  const transféré = requête.headers['x-forwarded-proto'];
  const protocoleDistant = typeof transféré === 'string' ? transféré.split(',')[0].trim() : undefined;
  if (proxiesDeConfiance > 0 && (protocoleDistant === 'https' || protocoleDistant === 'http')) return protocoleDistant;
  return (requête.socket as TLSSocket).encrypted ? 'https' : 'http';
};
