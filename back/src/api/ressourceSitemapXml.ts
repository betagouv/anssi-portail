import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import { Request, Response, Router } from 'express';
import { SitemapStream, streamToPromise } from 'sitemap';

import { ConfigurationServeur } from './configurationServeur.js';
import { corpsVide, valideCorpsRequete } from './zod.js';

interface LienSitemap {
  url: string;
  modifiéLe?: string;
}

const génèreSitemapXml = async (fichier: string, configurationServeur: ConfigurationServeur) => {
  try {
    const items = await configurationServeur.entrepôtItemsCyber.tous();
    const liensItems = items.flatMap((item) =>
      item.contenuHtml !== undefined ? [{ url: item.id, modifiéLe: new Date(item.modifiéLe).toISOString() }] : []
    );
    const liens = [
      ...configurationServeur.pages
        .filter(({ route, noindex }) => {
          if (noindex) return false;
          return route === 'publique' || (typeof route === 'object' && route.inclureDansSitemap);
        })
        .map((page) => ({
          url: page.slug,
          modifiéLe: page.modifiéLe ? new Date(page.modifiéLe).toISOString() : undefined,
        })),
      ...(await construitRoutesDynamiques(configurationServeur)),
      ...liensItems,
    ];
    const flux = new SitemapStream({ hostname: 'https://messervices.cyber.gouv.fr' });
    const contenu = streamToPromise(flux);
    for (const lien of liens) flux.write({ url: lien.url, lastmod: lien.modifiéLe });
    flux.end();
    const xml = await contenu;
    const temporaire = `${fichier}.${randomUUID()}.tmp`;
    try {
      fs.writeFileSync(temporaire, xml);
      fs.renameSync(temporaire, fichier);
    } finally {
      fs.rmSync(temporaire, { force: true });
    }
  } catch (erreur) {
    configurationServeur.rapporteur.erreur(erreur, 'Erreur lors de la génération du sitemap');
  }
};

export const ressourceSitemapXml = (configurationServeur: ConfigurationServeur) => {
  const cheminVersSitemapXml = configurationServeur.fournisseurChemin.front.sitemapXml();
  if (!cheminVersSitemapXml) return () => {};
  void génèreSitemapXml(cheminVersSitemapXml, configurationServeur);

  const routeur = Router();
  routeur.get('', valideCorpsRequete(corpsVide), (_requete: Request, reponse: Response) => {
    reponse.type('application/xml');
    reponse.sendFile(cheminVersSitemapXml);
  });
  return routeur;
};

const construitRoutesDynamiques = async ({
  entrepôtContact,
  entrepotFinancement,
  entrepotGuide,
  entrepôtArticle,
}: ConfigurationServeur): Promise<LienSitemap[]> => {
  const liensFinancement = (await entrepotFinancement.tous()).map((financement) => ({
    url: `/financements/${financement.id}`,
  }));

  const liensGuides = (await entrepotGuide.tous()).map((guide): LienSitemap => ({
    url: `/guides/${guide.id}`,
    modifiéLe: guide.dateMiseAJour.toString({ fractionalSecondDigits: 3 }),
  }));

  const liensArticlesBlog = (await entrepôtArticle.tousLesArticlesDeBlog()).map((résuméDArticle) => ({
    url: `/conseils-cyber/${résuméDArticle.slug}`,
  }));

  const liensContactsRégionaux = Object.keys(await entrepôtContact.régionaux()).map((codeRegion): LienSitemap => ({
    url: `/contacts/${codeRegion.toLowerCase()}`,
  }));

  return [...liensFinancement, ...liensGuides, ...liensArticlesBlog, ...liensContactsRégionaux];
};
