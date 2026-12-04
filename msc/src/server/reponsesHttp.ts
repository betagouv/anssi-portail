const réponse = (corps: Blob, options?: ResponseInit) => {
  const headers = new Headers(options?.headers);
  headers.set('Content-Length', String(corps.size));
  return new Response(corps, { ...options, headers });
};

export const réponseTexte = (texte: string, options?: ResponseInit) => réponse(new Blob([texte]), options);

export const réponseJson = (données: unknown, options?: ResponseInit) =>
  réponse(new Blob([JSON.stringify(données) ?? ''], { type: 'application/json' }), options);
