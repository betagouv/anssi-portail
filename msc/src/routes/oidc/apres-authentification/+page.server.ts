import { error, redirect } from '@sveltejs/kit';

import { lisÉtatProConnect } from '$lib/authentification/cookieProConnect';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url, locals, cookies }) => {
  const état = lisÉtatProConnect(cookies);
  if (!état?.nonce) error(401, 'Authentification refusée');

  const résultat = await locals.proConnect.authentifie(url, { state: état.state, nonce: état.nonce });
  if (résultat.type === 'création-compte')
    redirect(302, '/creation-compte?token=' + encodeURIComponent(résultat.token));
  if (résultat.type === 'mfa-insuffisante') error(403, 'Authentification multifacteur requise');
  if (résultat.type === 'refusée') error(401, 'Authentification refusée');
  redirect(302, '/apres-authentification');
};
