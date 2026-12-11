import { Readable } from 'node:stream';

import type { CleDuBucket } from '@infra/adaptateurCellar.js';

import type { ConfigurationServeur } from '../configurationServeur.js';

const uneHeure = Temporal.Duration.from({ hours: 1 }).total('seconds');
const cache = `public, max-age=${uneHeure}, s-maxage=${uneHeure}, must-revalidate, proxy-revalidate`;

export const chargeDocumentPublic =
  ({ cellar, entrepotGuide }: ConfigurationServeur) =>
  async (requête: Request, nom: string, bucket: CleDuBucket) => {
    if (!nom) return new Response('Not Found', { status: 404 });
    const fichier = await cellar.getStream(nom, bucket);
    if (!fichier) {
      if (bucket === 'GUIDES') {
        const guide = (await entrepotGuide.tous()).find((guide) => guide.nomsAnciensDocuments.includes(nom));
        if (guide) return new Response(null, { status: 301, headers: { Location: '/guides/' + guide.id } });
      }
      return new Response('Not Found', { status: 404 });
    }

    if (requête.signal.aborted) {
      fichier.flux.destroy();
      return new Response(null, { status: 499 });
    }

    const enTêtes = new Headers({
      'Content-Type': fichier.typeDeContenu,
      'Cache-Control': cache,
      Pragma: '',
      Expires: String(uneHeure),
      'Surrogate-Control': cache,
    });
    if (fichier.tailleDuContenu !== undefined) enTêtes.set('Content-Length', String(fichier.tailleDuContenu));

    if (requête.method === 'HEAD') {
      fichier.flux.destroy();
      return new Response(null, { headers: enTêtes });
    }

    return new Response(Readable.toWeb(fichier.flux) as unknown as ReadableStream<Uint8Array>, { headers: enTêtes });
  };
