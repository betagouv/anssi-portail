import { redirect } from '@sveltejs/kit';

import { écrisÉtatProConnect } from '$lib/authentification/cookieProConnect';

import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals, cookies }) => {
  const { url, state, nonce } = await locals.proConnect.commenceConnexion();
  écrisÉtatProConnect(cookies, { state, nonce }, 120);
  redirect(302, url, { external: true });
};
