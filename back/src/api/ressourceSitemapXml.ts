import fs, { writeFileSync } from 'fs';
import { basename } from 'node:path';
import matter from '@11ty/gray-matter';
import { Request, Response, Router } from 'express';
import { SitemapStream, streamToPromise } from 'sitemap';

import { ConfigurationServeur } from './configurationServeur.js';
import { siteFront } from './fournisseurChemin.js';
import { corpsVide, valideCorpsRequete } from './zod.js';

interface LienSitemap {
  url: string;
  modifiéLe?: string;
}

const récupèreLiens = (
  pages: string[],
  { fournisseurChemin }: ConfigurationServeur,
  pagesKit: LienSitemap[]
): LienSitemap[] => {
  const pagesRenommées = {
    '/front.html': '/front/accueil.html',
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
    const pageKit = pagesKit.find(({ url }) => url === page);
    if (pageKit) return pageKit;
    const cheminFichier = fournisseurChemin.jekyll.page(page);
    let cheminOriginel = cheminFichier.replace('/_site/', '/');
    cheminOriginel = cheminOriginel.replace('/index.', '.');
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

export const ressourceSitemapXml = (
  pagesStatiques: string[],
  configurationServeur: ConfigurationServeur,
  pagesKit: LienSitemap[] = []
) => {
  const cheminVersSitemapXml = configurationServeur.fournisseurChemin.front.sitemapXml();
  const rapporteur = configurationServeur.rapporteur;
  if (cheminVersSitemapXml.length === 0) return () => {};
  try {
    const sitemapStream = new SitemapStream({ hostname: 'https://messervices.cyber.gouv.fr' });

    const liensStatiques = récupèreLiens(pagesStatiques, configurationServeur, pagesKit);
    liensStatiques.forEach((lien) => {
      sitemapStream.write({
        url: lien.url,
        lastmod: lien.modifiéLe,
      });
    });

    construitRoutesDynamiques(configurationServeur, pagesKit).then((liensDynamiques) => {
      liensDynamiques.forEach((lien: LienSitemap) => {
        sitemapStream.write({
          url: lien.url,
          lastmod: lien.modifiéLe,
        });
      });

      sitemapStream.end();

      streamToPromise(sitemapStream)
        .then((data) => {
          writeFileSync(cheminVersSitemapXml, data.toString());
          // eslint-disable-next-line no-console
          console.log(`Sitemap généré : ${cheminVersSitemapXml}`);
        })
        .catch((err) => {
          rapporteur.erreur(err, 'Erreur lors de la génération');
        });
    });
  } catch (error) {
    rapporteur.erreur(error, 'Erreur lors de la génération du sitemap');
  }

  const routeur = Router();
  routeur.get('', valideCorpsRequete(corpsVide), (_requete: Request, reponse: Response) => {
    reponse.type('application/xml');
    reponse.sendFile(cheminVersSitemapXml);
  });
  return routeur;
};

const construitRoutesDynamiques = async (
  { entrepôtContact, entrepotFinancement, entrepotGuide, entrepôtArticle }: ConfigurationServeur,
  pagesKit: LienSitemap[]
): Promise<LienSitemap[]> => {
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

  const contientFicheDétaillée = (chemin: string) => {
    chemin = chemin.replace('site/', '').replace('.html', '.md');
    const contenuDuFichier = fs.readFileSync(chemin, 'utf-8');
    return contenuDuFichier.includes('avecFicheDetaillee: true');
  };

  const liensRessources = siteFront
    .fichiers()
    .filter((f) => f.indexOf('front/_site/ressources') >= 0)
    .filter((f) => f.indexOf('.html') >= 0)
    .filter(contientFicheDétaillée)
    .map((f): LienSitemap => {
      const cheminOriginel = f.replace('/_site/ressources/', '/_ressources/').replace('.html', '.md');
      const données = matter(fs.readFileSync(cheminOriginel, 'utf-8')).data;
      return { url: `/ressources/${basename(f, '.html')}`, modifiéLe: new Date(données.modifiéLe).toISOString() };
    });

  const servicesMigrés = pagesKit.filter(({ url }) => url.startsWith('services/'));
  const liensServices = siteFront
    .fichiers()
    .filter((f) => f.indexOf('front/_site/services') >= 0)
    .filter((f) => f.indexOf('.html') >= 0)
    .filter((f) => f.indexOf('index.html') < 0)
    .filter((f) => !servicesMigrés.some((page) => page.url === 'services/' + basename(f, '.html')))
    .filter(contientFicheDétaillée)
    .map((f): LienSitemap => {
      const cheminOriginel = f.replace('/_site/services/', '/_services/').replace('.html', '.md');
      const données = matter(fs.readFileSync(cheminOriginel, 'utf-8')).data;
      return { url: `/services/${basename(f, '.html')}`, modifiéLe: new Date(données.modifiéLe).toISOString() };
    });

  // Respecte l’ordre des noms de fichiers de la collection Jekyll, extension comprise.
  liensServices.push(...servicesMigrés.map((page) => ({ ...page, url: '/' + page.url })));
  liensServices.sort((a, b) => Buffer.compare(Buffer.from(a.url + '.html'), Buffer.from(b.url + '.html')));

  const liensContactsRégionaux = Object.keys(await entrepôtContact.régionaux()).map((codeRegion): LienSitemap => ({
    url: `/contacts/${codeRegion.toLowerCase()}`,
  }));

  return [
    ...liensFinancement,
    ...liensGuides,
    ...liensArticlesBlog,
    ...liensRessources,
    ...liensServices,
    ...liensContactsRégionaux,
  ];
};
