import { error } from '@sveltejs/kit';

import { CollectionGuide, type Guide } from '$lib/catalogue/Guide.types';
import { guidePourCarteItem } from '$lib/catalogue/guides/guide';
import { estFavoriDePage } from '$lib/favoris/estFavoriDePage.server';
import { chargeNombreOrganisationsAccompagnées } from '$lib/passerelles/statistiquesDePage.server';

import type { PageServerLoad } from './$types';

const parcoursParGuide = new Map<string, 'allégé' | 'complet'>([
  ['/guides/guide-dhygiene-informatique', 'allégé'],
  ['/guides/recommandations-relatives-lauthentification-multifacteur-et-aux-mots-de-passe', 'allégé'],
  ['/guides/bonnes-pratiques-lusage-des-professionnels-en-deplacement', 'allégé'],
  ['/guides/anticiper-et-gerer-sa-communication-de-crise-cyber', 'allégé'],
  ['/guides/essentiels-wifi', 'allégé'],
  ['/guides/hygiene-numerique-des-telephones-mobiles', 'allégé'],
  ['/guides/la-methode-ebios-risk-manager-le-guide', 'complet'],
  ['/guides/fiches-pratiques-recyf', 'complet'],
  ['/guides/recommandations-de-securite-pour-un-systeme-dia-generative', 'complet'],
  ['/guides/recommandations-relatives-ladministration-securisee-des-si', 'complet'],
  ['/guides/mecanismes-cryptographiques', 'complet'],
  ['/guides/recommandations-pour-ladministration-securisee-des-si-reposant-sur-ad', 'complet'],
  ['/guides/recommandations-de-securite-relatives-un-systeme-gnulinux', 'complet'],
  ['/guides/recommandations-pour-les-architectures-des-si-sensibles-ou-dr', 'complet'],
  ['/guides/cartographie-du-systeme-dinformation', 'complet'],
  ['/guides/securisation-des-systemes-de-controle-dacces-physique-et-videoprotection', 'complet'],
]);

export const load: PageServerLoad = async ({ locals, params }) => {
  const page = await locals.contenus.guide(params.slug);
  if (!page) error(404);
  if (!page.publié) return { seo: page.seo };

  const guide = guidePourCarteItem(page.guideInitial as Guide);
  const aDesCollections = guide.collections.some((collection) => collection !== CollectionGuide.AUTRE);
  let guidesDeMêmesCollections: Guide[] | undefined;
  if (aDesCollections) {
    try {
      const guides = await locals.contenus.guidesDeMêmesCollections(params.slug);
      guidesDeMêmesCollections = ((guides ?? []) as Guide[]).map(guidePourCarteItem);
    } catch (erreur) {
      locals.rapporteur.erreur(erreur, 'Chargement des guides des mêmes collections');
      guidesDeMêmesCollections = [];
    }
  }
  const parcours = parcoursParGuide.get(guide.id);
  return {
    seo: page.seo,
    guide,
    guidesDeMêmesCollections,
    estFavori: await estFavoriDePage(guide.id, locals),
    parcours,
    organisationsAccompagnées: parcours ? await chargeNombreOrganisationsAccompagnées(locals) : undefined,
  };
};
