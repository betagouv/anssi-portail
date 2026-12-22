import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import matter from '@11ty/gray-matter';
import { Request, Response, Router } from 'express';
import { SitemapStream, streamToPromise } from 'sitemap';

import { collectionsGuidesDisponibles } from '@metier/collectionsGuides.js';

import { ConfigurationServeur } from './configurationServeur.js';
import { corpsVide, valideCorpsRequete } from './zod.js';

interface LienSitemap {
  url: string;
  modifiéLe?: string;
}

const récupèreLiens = (pages: string[], { fournisseurChemin }: ConfigurationServeur): LienSitemap[] => {
  const pagesRenommées = {
    '/cyberdepart/diagnostic-gratuit.html': '/diagnostic-gratuit.html',
    '/prestataires-labellises.html': '/prestataires.html',
    '/faire-le-test.html': '/mini-tests.html',
    '/vrai-faux.html': '/mini-test-vrai-faux.html',
    '/vrai-faux/quiz.html': '/mini-test-vrai-faux-quiz.html',
    '/reflexes-cyber-en-ligne.html': '/mini-test-reflexe-cyber.html',
    '/reflexes-cyber-en-ligne/parcours.html': '/mini-test-reflexe-cyber-parcours.html',
    '/hameconnage.html': '/mini-test-hameconnage.html',
    '/hameconnage/test.html': '/mini-test-hameconnage-test.html',
  };

  return pages.map((page): LienSitemap => {
    const cheminFichier = fournisseurChemin.jekyll.page(page);
    let cheminOriginel = cheminFichier
      .replace('/_site/', '/pages/')
      .replace('/index.html', page ? '.html' : '/accueil.html');
    for (const [pageRenomméParJekyll, nomFichierOriginel] of Object.entries(pagesRenommées)) {
      if (cheminOriginel.endsWith(pageRenomméParJekyll)) {
        cheminOriginel = cheminOriginel.replace(pageRenomméParJekyll, nomFichierOriginel);
        break;
      }
    }

    const données = matter(fs.readFileSync(cheminOriginel, 'utf-8')).data;
    return {
      url: page,
      modifiéLe: données.modifiéLe ? new Date(données.modifiéLe).toISOString() : undefined,
    };
  });
};

const génèreSitemapXml = async (
  fichier: string,
  pagesStatiques: string[],
  configurationServeur: ConfigurationServeur
) => {
  try {
    const items = await configurationServeur.entrepôtItemsCyber.tous();
    const liensItems = items.flatMap((item) =>
      item.contenuHtml !== undefined ? [{ url: item.id, modifiéLe: new Date(item.modifiéLe).toISOString() }] : []
    );
    const liens = [
      ...récupèreLiens(pagesStatiques, configurationServeur),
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

export const ressourceSitemapXml = (pagesStatiques: string[], configurationServeur: ConfigurationServeur) => {
  const cheminVersSitemapXml = configurationServeur.fournisseurChemin.front.sitemapXml();
  if (!cheminVersSitemapXml) return () => {};
  void génèreSitemapXml(cheminVersSitemapXml, pagesStatiques, configurationServeur);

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

  const guides = await entrepotGuide.tous();
  const liensGuides = guides.map((guide): LienSitemap => ({
    url: `/guides/${guide.id}`,
    modifiéLe: guide.dateMiseAJour.toString({ fractionalSecondDigits: 3 }),
  }));
  const liensCollectionsGuides = collectionsGuidesDisponibles(guides).map(({ chemin }) => ({ url: chemin }));

  const liensArticlesBlog = (await entrepôtArticle.tousLesArticlesDeBlog()).map((résuméDArticle) => ({
    url: `/conseils-cyber/${résuméDArticle.slug}`,
  }));

  const liensContactsRégionaux = Object.keys(await entrepôtContact.régionaux()).map((codeRegion): LienSitemap => ({
    url: `/contacts/${codeRegion.toLowerCase()}`,
  }));

  return [
    ...liensFinancement,
    ...liensGuides,
    ...liensCollectionsGuides,
    ...liensArticlesBlog,
    ...liensContactsRégionaux,
  ];
};
