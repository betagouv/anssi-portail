import { decodeHTML } from 'entities';

import { texteSansHtml as sansHtml } from '@plateforme/aseptisationDuHtml';
import type { PropriétésFilAriane } from '@ui/filAriane';

import type {
  DonnéesLiéesJson,
  DonnéesLiéesJsonFilAriane,
  DonnéesLiéesJsonPage,
  EntitéPrincipale,
  PointDeContact,
  Référence,
  TypeDePage,
} from './donneesLieesJson.schema';

type Collection = '/catalogue' | '/financements' | '/conseils-cyber';

export type MétadonnéesSeo = {
  url: URL;
  titre: string;
  description?: string;
  langue: string;
  image?: string;
  noindex?: boolean;
  pageIntrouvable?: boolean;
  environnement?: string;
  verificationGoogle?: string;
};

type Entrée = { name: string; url?: string; item?: PointDeContact | Référence<'webpage'> };
export type DéfinitionDePage = {
  type: TypeDePage;
  filAriane?: PropriétésFilAriane;
  collection?: Collection;
} & (
  | { liste?: Entrée[]; entitéPrincipale?: never }
  | { liste?: never; entitéPrincipale?: EntitéPrincipale | Référence<'website' | 'organization' | 'mainentity'> }
);

export type PropriétésSeo = {
  titre?: string;
  description?: string;
  cheminCanonique?: string;
  variantesLinguistiques?: Record<string, string>;
  donnéesStructurées: (métadonnées: MétadonnéesSeo) => DéfinitionDePage | undefined;
};

export const texte = (valeur: string) => decodeHTML(valeur).replace(/\s+/g, ' ').trim();

export const texteSansHtml = (valeur: string) => texte(sansHtml(valeur));

export const titreAvecNomDuSite = (titre: string) => (titre ? `${titre} | MesServicesCyber` : '');

export const sérialiseScriptsJsonLd = (données: Record<string, unknown>[]) =>
  données
    .map((donnée) => {
      const json = JSON.stringify({ '@context': 'https://schema.org', ...donnée }).replaceAll('<', '\\u003c');
      return '<script type="application/ld+json">' + json + '</script>';
    })
    .join('\n');

export const urlAbsolue = (href: string | undefined, url?: URL) => {
  if (!href) return;
  const destination = URL.parse(href, url);
  return destination && ['http:', 'https:'].includes(destination.protocol) ? destination.href : undefined;
};

export const référence = <Fragment extends string>(
  url: URL,
  fragment: Fragment,
  chemin?: string
): Référence<Fragment> => ({
  '@id': `${chemin === undefined ? url.href : new URL(chemin, url).href}#${fragment}`,
});

export const entréeDePage = (url: URL, name: string, chemin: string): Entrée => ({
  name: texte(name),
  url: chemin,
  item: référence(url, 'webpage', chemin),
});

const construitFilAriane = (url: URL, filAriane: PropriétésFilAriane): DonnéesLiéesJsonFilAriane | undefined => {
  const entrées = [
    { nom: 'Accueil', lien: '/' },
    ...(filAriane.parents ?? []),
    { nom: filAriane.feuille, lien: url.href },
  ];
  const itemListElement = entrées.map((entrée, i) => ({
    '@type': 'ListItem' as const,
    position: i + 1,
    name: texte(entrée.nom),
    item: new URL(entrée.lien, url).href,
  }));
  if (itemListElement.some((élément) => !élément.name)) return;
  return {
    '@type': 'BreadcrumbList',
    ...référence(url, 'breadcrumb'),
    itemListElement,
  };
};

export const construitPage = (contexte: MétadonnéesSeo, options: DéfinitionDePage): DonnéesLiéesJson[] => {
  const { url, titre, description, langue } = contexte;
  const name = texte(titre);
  const site = référence(url, 'website', '/');
  const filAriane = options.filAriane ? construitFilAriane(url, options.filAriane) : undefined;
  const page: DonnéesLiéesJsonPage = {
    '@type': options.type,
    ...référence(url, 'webpage'),
    url: url.href,
    name,
    ...(description?.trim() ? { description: texte(description) } : {}),
    inLanguage: langue,
    isPartOf: options.collection ? [site, référence(url, 'webpage', options.collection)] : site,
    publisher: référence(url, 'organization', '/'),
    ...(filAriane ? { breadcrumb: { '@id': filAriane['@id'] } } : {}),
  };
  const documents: DonnéesLiéesJson[] = [page];
  if (filAriane) documents.push(filAriane);
  if (options.liste) {
    const liste = référence(url, 'itemlist');
    page.mainEntity = liste;
    documents.push({
      '@type': 'ItemList',
      ...liste,
      name,
      numberOfItems: options.liste.length,
      mainEntityOfPage: { '@id': page['@id'] },
      itemListElement: options.liste.map((entrée, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: entrée.name,
        url: urlAbsolue(entrée.url, url),
        item: entrée.item,
      })),
    });
  } else if (options.entitéPrincipale) {
    const entité = options.entitéPrincipale;
    if ('@type' in entité) {
      const principale = référence(url, 'mainentity');
      page.mainEntity = principale;
      documents.push({
        ...entité,
        description: entité.description || page.description,
        ...principale,
        url: url.href,
        mainEntityOfPage: { '@id': page['@id'] },
      });
    } else {
      page.mainEntity = entité;
    }
  }
  return documents;
};
