import { error } from '@sveltejs/kit';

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
  const parcours = page.guideInitial ? parcoursParGuide.get('/guides/' + params.slug) : undefined;
  return {
    ...page,
    estFavori: !!page.guideInitial && (await estFavoriDePage('/guides/' + params.slug, locals)),
    parcours,
    organisationsAccompagnées: parcours ? await chargeNombreOrganisationsAccompagnées(locals) : undefined,
  };
};
