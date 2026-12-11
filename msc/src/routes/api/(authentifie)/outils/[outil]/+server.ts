import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals, params }) => {
  const nom = params.outil;
  const fichier = await locals.outils.télécharge(nom);
  if (fichier === null) return new Response('Internal Server Error', { status: 500 });
  if (!fichier) return new Response('Not Found', { status: 404 });
  const enTêtes = new Headers({
    'Content-Type': fichier.type,
    'Content-Disposition': 'attachment; filename=' + (fichier.nomEntreGuillemets ?? nom),
  });
  if (fichier.taille !== undefined && Number.isFinite(fichier.taille))
    enTêtes.set('Content-Length', String(fichier.taille));
  return new Response(fichier.corps, { headers: enTêtes });
};
