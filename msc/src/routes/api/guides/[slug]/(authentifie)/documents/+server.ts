import { basename } from 'node:path';
import { parametresRepetes } from '#server/http/parametresRepetes';

import type { RequestHandler } from './$types';
import { guideIntrouvable, refus } from './erreurs.server';
import { schemaAjoutDocumentGuide } from './schema.server';

export const GET: RequestHandler = async ({ locals, params }) => {
  if (!(await locals.documentsGuide.autorisé())) return refus();
  const documents = await locals.documentsGuide.liste(params.slug);
  return documents ? Response.json(documents) : guideIntrouvable(params.slug);
};
export const POST: RequestHandler = async ({ locals, params, request }) => {
  if (!(await locals.documentsGuide.autorisé())) return refus();
  let formulaire: FormData;
  try {
    formulaire = await request.formData();
  } catch {
    return Response.json({ erreur: 'Document obligatoire' }, { status: 400 });
  }
  const document = formulaire.getAll('document-guide')[0];
  if (!(document instanceof File) || !document.name) {
    return Response.json({ erreur: 'Document obligatoire' }, { status: 400 });
  }
  const paramètres = new URLSearchParams();
  for (const [champ, valeur] of formulaire) {
    if (typeof valeur === 'string') paramètres.append(champ, valeur);
    else if (valeur !== document) return Response.json({ erreur: 'Une erreur est survenue' }, { status: 400 });
  }
  const nom = basename(document.name.replaceAll('\\', '/'));
  const validation = schemaAjoutDocumentGuide.safeParse({
    body: parametresRepetes(paramètres),
    file: { originalname: nom, mimetype: document.type },
  });
  if (!validation.success) return new Response('Bad Request', { status: 400 });

  const résultat = await locals.documentsGuide.ajoute(
    params.slug,
    document,
    nom,
    validation.data.body.libelleDuLien,
    validation.data.body.genereVisuel === 'true'
  );
  if (résultat === 'guide-introuvable') return guideIntrouvable(params.slug);
  if (résultat === 'déjà-présent')
    return Response.json({ erreur: `Le document "${nom}" existe déjà pour ce guide` }, { status: 400 });
  return new Response(null, { status: 201 });
};
