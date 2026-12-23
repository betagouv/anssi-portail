import type { Page } from '../page';
import type { MétadonnéesSeo } from './donneesStructurees';

export const construisMétadonnéesSeo = (page: Page, location: URL): MétadonnéesSeo => ({
  url: new URL(page.slug, location.origin),
  titre: page.titre ?? '',
  description: page.description,
  langue: 'fr',
  image: page.image,
  noindex: page.noindex,
  pageErreur: page.slug === '/404' || page.slug === '/500',
  environnement: process.env.APP_ENV,
  verificationGoogle: process.env.GOOGLE_SEARCH_CONSOLE_VERIFICATION,
});
