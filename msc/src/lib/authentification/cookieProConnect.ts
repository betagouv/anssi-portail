import type { Cookies } from '@sveltejs/kit';

const nomCookie = 'AgentConnectInfo';
const options = { path: '/', httpOnly: true, secure: true, sameSite: 'none' } as const;

export const écrisÉtatProConnect = (cookies: Cookies, état: { state: string; nonce?: string }, maxAge: number) => {
  cookies.set(nomCookie, 'j:' + JSON.stringify(état), { ...options, maxAge });
};

export const lisÉtatProConnect = (cookies: Cookies) => {
  const contenu = cookies.get(nomCookie);
  if (!contenu?.startsWith('j:')) return;
  try {
    const état: unknown = JSON.parse(contenu.slice(2));
    if (typeof état !== 'object' || état === null || !('state' in état) || typeof état.state !== 'string') return;
    return {
      state: état.state,
      nonce: 'nonce' in état && typeof état.nonce === 'string' ? état.nonce : undefined,
    };
  } catch {
    return;
  }
};

export const effaceÉtatProConnect = (cookies: Cookies) => cookies.delete(nomCookie, options);
