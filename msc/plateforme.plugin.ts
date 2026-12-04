import { resolve } from 'node:path';
import type { Plugin } from 'vite';

const préfixe = '@plateforme/';

export const résoutPlateforme = (): Plugin => ({
  name: 'plateforme-msc',
  resolveId(id, _importer, options) {
    if (!id.startsWith(préfixe)) return null;
    const module = id.slice(préfixe.length);
    return resolve(import.meta.dirname, 'src/lib/plateforme', module + (options.ssr ? '.serveur.ts' : '.client.ts'));
  },
});
