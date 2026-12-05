import { redirect } from '@sveltejs/kit';
import { réponseTexte } from '#server/http/reponsesHttp';

import { effaceÉtatProConnect, lisÉtatProConnect } from '$lib/authentification/cookieProConnect';

import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ url, locals, cookies }) => {
  const état = lisÉtatProConnect(cookies);
  const paramètres = url.searchParams.getAll('state');
  if (!état || paramètres.length !== 1 || paramètres[0] !== état.state)
    return réponseTexte('Unauthorized', { status: 401 });

  effaceÉtatProConnect(cookies);
  cookies.delete('session', { path: '/' });
  locals.proConnect.fermeSession();
  redirect(302, '/');
};
