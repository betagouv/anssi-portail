import { sequence, type Handle, type HandleServerError } from '@sveltejs/kit/hooks';
import { gèreCors } from '#server/cors';
import { prépareNavigation, vérifieAccès } from '#server/politiquesHttp';
import { dev } from '$app/env';

import type { ContexteMSC } from '../contexte';

// Empreinte du seul attribut style de #svelte-announcer dans le composant racine de SvelteKit.
const styleAnnonceNavigation = "'sha256-S8qMpvofolR8Mpjy4kQvEm7m1q8clzU4dfDH0AmvZjo='";

const initialiseContexte: Handle = ({ event, resolve }) => {
  const requête = event.platform?.req ?? event.request;
  if (!('msc' in requête) || !requête.msc) throw new Error('Contexte MSC absent de la requête Node');
  Object.assign(event.locals, requête.msc as ContexteMSC);
  return resolve(event);
};

const rendPage: Handle = async ({ event, resolve }) => {
  const réponse = await resolve(event, {
    transformPageChunk: ({ html }) => html.replace('__VERSION_KIT_UI__', import.meta.env.VERSION_KIT_UI),
  });
  // Kit signe son script de démarrage. Conserver les autres directives Helmet et
  // autoriser le même nonce pour les styles des composants du kit UI.
  const cspKit = réponse.headers.get('content-security-policy');
  const nonce = cspKit?.match(/'nonce-[^']+'/u)?.[0];
  if (nonce && event.locals.politiqueDeSécurité) {
    réponse.headers.set(
      'content-security-policy',
      event.locals.politiqueDeSécurité
        .replace(/\bscript-src /u, `script-src ${nonce} `)
        .replace(
          /\bstyle-src (?![^;]*'unsafe-inline')/u,
          `style-src-attr 'unsafe-hashes' ${styleAnnonceNavigation};style-src ${dev ? "'unsafe-inline'" : nonce} `
        )
    );
  }
  if (réponse.ok && event.locals.statutRendu !== 200) {
    return new Response(réponse.body, { headers: réponse.headers, status: event.locals.statutRendu });
  }
  return réponse;
};
export const handle = sequence(initialiseContexte, gèreCors, vérifieAccès, prépareNavigation, rendPage);

export const handleError: HandleServerError = ({ error, event, kind }) => {
  if (kind === 'unknown' || (kind === 'framework' && error.status >= 500))
    event.locals.rapporteur?.erreur(error, 'SvelteKit');
};
