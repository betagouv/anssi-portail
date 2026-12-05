import { Readable } from 'node:stream';
import { SitemapStream, streamToPromise } from 'sitemap';

import fiches from '@anssi-portail/msc/fiches.json' with { type: 'json' };
import pagesKit from '@anssi-portail/msc/pages.json' with { type: 'json' };

import type { ConfigurationServeur } from '../configurationServeur.js';

const pagesStatiquesDuSitemap = [
  'catalogue',
  'test-maturite',
  'niveaux-maturite',
  'apres-authentification',
  'a-propos',
  'mentions-legales',
  'confidentialite',
  'cgu',
  'accessibilite',
  'creation-compte',
  'securite',
  'statistiques',
  'inscription',
  'cyberdepart/diagnostic-gratuit',
  'session-groupe',
  'resultats-session-groupe',
  'prestataires-labellises',
  'contacts',
  'nis2',
  'collectivites',
  'associations',
  'entreprises',
  'sante',
  'abonnement-infolettre',
  'confirmation-abonnement-infolettre',
  'faire-le-test',
  'vrai-faux',
  'vrai-faux/quiz',
  'reflexes-cyber-en-ligne',
  'reflexes-cyber-en-ligne/parcours',
  'exposition',
  'conseils-cyber',
  'parcours-securisation',
  'parcours-cyberdepart',
  'parcours-securisation-complet',
  'simulateur-nis2',
  'integrer-webc',
  'hameconnage',
  'hameconnage/test',
];

interface LienSitemap {
  url: string;
  modifiéLe?: string;
}

export const sitemap = (configuration: ConfigurationServeur) => {
  const statiques = Object.entries(pagesKit)
    .filter(([url]) => pagesStatiquesDuSitemap.includes(url))
    .map(([url, page]) => ({ url, modifiéLe: 'modifiéLe' in page ? page.modifiéLe : undefined }));

  const construit = async () => {
    const liens = [...statiques, ...(await construitRoutesDynamiques(configuration))];
    const entrées = liens.map(({ url, modifiéLe }) => ({ url, lastmod: modifiéLe }));
    const flux = Readable.from(entrées).pipe(new SitemapStream({ hostname: 'https://messervices.cyber.gouv.fr' }));
    return (await streamToPromise(flux)).toString();
  };

  let contenu: Promise<string> | undefined;
  return async () => {
    contenu ??= construit().catch((erreur: unknown) => {
      contenu = undefined;
      throw erreur;
    });
    return new Response(await contenu, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
  };
};

const construitRoutesDynamiques = async ({
  entrepôtContact,
  entrepotFinancement,
  entrepotGuide,
  entrepôtArticle,
}: ConfigurationServeur): Promise<LienSitemap[]> => {
  const liensFinancement = (await entrepotFinancement.tous()).map((financement) => ({
    url: `/financement/${financement.id}`,
  }));

  const liensGuides = (await entrepotGuide.tous()).map((guide): LienSitemap => ({
    url: `/guides/${guide.id}`,
    modifiéLe: guide.dateMiseAJour.toString({ fractionalSecondDigits: 3 }),
  }));

  const liensArticlesBlog = (await entrepôtArticle.tousLesArticlesDeBlog()).map((résuméDArticle) => ({
    url: `/conseils-cyber/${résuméDArticle.slug}`,
  }));

  const liensFiches = Object.entries(fiches)
    .filter(([, fiche]) => 'avecFicheDetaillee' in fiche && fiche.avecFicheDetaillee)
    .map(([url, fiche]) => ({
      url,
      modifiéLe: 'modifieLe' in fiche ? new Date(fiche.modifieLe).toISOString() : undefined,
    }));

  const liensContactsRégionaux = Object.keys(await entrepôtContact.régionaux()).map((codeRegion): LienSitemap => ({
    url: `/contacts/${codeRegion.toLowerCase()}`,
  }));

  return [...liensFinancement, ...liensGuides, ...liensArticlesBlog, ...liensFiches, ...liensContactsRégionaux];
};
