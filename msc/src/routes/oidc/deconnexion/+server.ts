import { redirect } from '@sveltejs/kit';

import { écrisÉtatProConnect } from '$lib/authentification/cookieProConnect';

import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals, cookies }) => {
  const { url, state } = await locals.proConnect.commenceDéconnexion();
  écrisÉtatProConnect(cookies, { state }, 30);
  redirect(302, url, { external: true });
};
