import { writeFileSync } from 'node:fs';
import { Request, Response, Router } from 'express';
import { SitemapStream, streamToPromise } from 'sitemap';

import fiches from '@anssi-portail/msc/fiches.json' with { type: 'json' };

import { ConfigurationServeur } from './configurationServeur.js';
import { corpsVide, valideCorpsRequete } from './zod.js';

interface LienSitemap {
  url: string;
  modifiéLe?: string;
}

export const ressourceSitemapXml = (liensStatiques: LienSitemap[], configurationServeur: ConfigurationServeur) => {
  const cheminVersSitemapXml = configurationServeur.fournisseurChemin.front.sitemapXml();
  const rapporteur = configurationServeur.rapporteur;
  if (cheminVersSitemapXml.length === 0) return () => {};
  try {
    const sitemapStream = new SitemapStream({ hostname: 'https://messervices.cyber.gouv.fr' });

    liensStatiques.forEach((lien) => {
      sitemapStream.write({
        url: lien.url,
        lastmod: lien.modifiéLe,
      });
    });

    construitRoutesDynamiques(configurationServeur).then((liensDynamiques) => {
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
