import type { Server, ServerResponse } from 'node:http';

import { créeRendu } from '@anssi-portail/msc/rendu';

import type { ConfigurationServeur } from '@api/configurationServeur.js';
import type { RequêteMSC } from '@api/msc/requete.js';

import { initialiseContexteRequête } from '../contexteRequete.js';

const entêteProtocoleInterne = 'x-msc-proto';
process.env.PROTOCOL_HEADER ??= entêteProtocoleInterne;
// Le dépôt de PDF conserve la taille acceptée avant la migration. Les formulaires JSON ont leur propre limite.
process.env.BODY_SIZE_LIMIT ??= 'Infinity';

export const gestionnaireSvelteKit = (configuration: ConfigurationServeur, serveur: Server) => {
  let rendu: ReturnType<typeof créeRendu>;
  const créeContexteRequête = initialiseContexteRequête(configuration);

  return async (req: RequêteMSC, res: ServerResponse) => {
    const statutRendu = res.statusCode;
    const url = statutRendu === 503 ? '/maintenance' : (req.url ?? '/');
    const racineAvecPlusieursSlashs = /^\/{2,}(?:\?(.*))?$/su.exec(url);
    if (racineAvecPlusieursSlashs) {
      const [, paramètres] = racineAvecPlusieursSlashs;
      res.statusCode = 308;
      res.setHeader('Location', paramètres === undefined ? '/' : `/?${paramètres}`);
      res.end();
      return;
    }
    let contexte: ReturnType<typeof créeContexteRequête>;
    req.msc = {
      statutRendu,
      get contexte() {
        return (contexte ??= créeContexteRequête(req, res, statutRendu));
      },
    };
    req.headers[entêteProtocoleInterne] = req.protocol;
    const handler = await (rendu ??= créeRendu(serveur));
    await handler(req, res, () => {
      res.statusCode = 404;
      res.end('Not Found');
    });
  };
};
