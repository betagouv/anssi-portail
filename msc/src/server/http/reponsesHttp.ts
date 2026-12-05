const réponseAvecLongueur = (corps: Blob, options?: ResponseInit) => {
  const réponse = new Response(corps, options);
  // SvelteKit retire le corps des réponses HEAD avant de les transmettre à Node.
  réponse.headers.set('Content-Length', String(corps.size));
  return réponse;
};

export const réponseTexte = (texte: string, options?: ResponseInit) => réponseAvecLongueur(new Blob([texte]), options);

export const réponseJson = (données: unknown, options?: ResponseInit) =>
  réponseAvecLongueur(new Blob([JSON.stringify(données) ?? ''], { type: 'application/json' }), options);
