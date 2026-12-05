import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
  if (!(await locals.documentsGuide.autorisé())) return { autorisé: false as const };

  const identifiantGuide = url.searchParams.get('idGuide') ?? '';
  const [guides, documents] = await Promise.all([
    locals.contenus.guidesPubliés('travail'),
    identifiantGuide ? locals.documentsGuide.liste(identifiantGuide) : undefined,
  ]);
  return {
    autorisé: true as const,
    identifiantGuide,
    identifiants: guides.map((guide) => guide.id).sort(),
    documents:
      documents?.map(({ libelle, nomFichier, chemin }) => ({ libelle, nomFichier, chemin: chemin.toString() })) ?? [],
  };
};
