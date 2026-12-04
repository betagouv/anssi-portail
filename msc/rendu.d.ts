import type { IncomingMessage, Server, ServerResponse } from 'node:http';

export function créeRendu(
  serveur: Server
): Promise<(req: IncomingMessage, res: ServerResponse, next: () => void) => void | Promise<void>>;
