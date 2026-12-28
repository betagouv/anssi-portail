export type TypeDePage = 'WebPage' | 'AboutPage' | 'CollectionPage' | 'ItemPage' | 'ContactPage';

type Identifiant<Fragment extends string> = `${string}#${Fragment}`;

export type Référence<Fragment extends string> = { '@id': Identifiant<Fragment> };

export type DonnéesLiéesJsonPage = {
  '@type': TypeDePage;
  '@id': Identifiant<'webpage'>;
  url: string;
  name: string;
  description?: string;
  inLanguage: string;
  isPartOf: Référence<'website'> | [Référence<'website'>, Référence<'webpage'>];
  publisher: Référence<'organization'>;
  breadcrumb?: Référence<'breadcrumb'>;
  mainEntity?: Référence<'website' | 'organization' | 'itemlist' | 'mainentity'>;
};

type ÉlémentDeListe = {
  '@type': 'ListItem';
  position: number;
  name: string;
};

type ÉlémentDuFilAriane = ÉlémentDeListe & { item: string };
export type PointDeContact = {
  '@type': 'ContactPoint';
  name: string;
  description?: string;
  email?: string;
  telephone?: string;
  url?: string;
};

type ÉlémentDeCollection = ÉlémentDeListe & { url?: string; item?: PointDeContact | Référence<'webpage'> };

export type DonnéesLiéesJsonFilAriane = {
  '@type': 'BreadcrumbList';
  '@id': Identifiant<'breadcrumb'>;
  itemListElement: ÉlémentDuFilAriane[];
};

type DonnéesLiéesJsonListe = {
  '@type': 'ItemList';
  '@id': Identifiant<'itemlist'>;
  name: string;
  numberOfItems: number;
  itemListElement: ÉlémentDeCollection[];
  mainEntityOfPage: Référence<'webpage'>;
};

type EntitéNommée = { name: string; description?: string };

type Œuvre = EntitéNommée & {
  inLanguage: string;
  publisher?: Référence<'organization'>;
};

type DocumentNumérique = Œuvre & {
  '@type': 'DigitalDocument';
  workTranslation?: Référence<'mainentity'>;
  translationOfWork?: Référence<'mainentity'>;
  dateModified: string;
  image?: string;
  hasPart?: { '@type': 'DigitalDocument'; name: string; url: string }[];
};

type Ressource = Œuvre & {
  '@type': 'CreativeWork' | ['CreativeWork', 'LearningResource'];
  image?: string;
  encoding?: { '@type': 'MediaObject'; contentUrl: string; encodingFormat: string };
};

type Article = Œuvre & {
  '@type': 'Article' | 'BlogPosting';
  headline: string;
  datePublished?: string;
  dateModified?: string;
};

type Service = EntitéNommée & {
  '@type': 'Service' | 'GovernmentService';
  serviceType: string;
  provider?: Référence<'organization'>;
  image?: string;
  availableChannel?: { '@type': 'ServiceChannel'; serviceUrl: string };
};

type Cours = Œuvre & {
  '@type': 'Course';
  provider?: Référence<'organization'>;
  image?: string;
};

type Quiz = Œuvre & { '@type': 'Quiz' };

type ApplicationWeb = Œuvre & {
  '@type': 'WebApplication';
  applicationCategory: string;
};

type Législation = Œuvre & {
  '@type': 'Legislation';
  legislationIdentifier: string;
  sameAs: string;
};

type DispositifDeFinancement = EntitéNommée & {
  '@type': 'FundingScheme';
  areaServed: string[];
  keywords: string[];
  funder?: { '@type': 'Organization'; name: string };
};

type EntitéGénérique = EntitéNommée & { '@type': 'Thing' };

export type EntitéPrincipale =
  | DocumentNumérique
  | Ressource
  | Article
  | Service
  | Cours
  | Quiz
  | ApplicationWeb
  | Législation
  | DispositifDeFinancement
  | EntitéGénérique;

type DonnéesLiéesJsonEntité = EntitéPrincipale & {
  '@id': Identifiant<'mainentity'>;
  url: string;
  mainEntityOfPage: Référence<'webpage'>;
};

export type DonnéesLiéesJson =
  | DonnéesLiéesJsonPage
  | DonnéesLiéesJsonFilAriane
  | DonnéesLiéesJsonListe
  | DonnéesLiéesJsonEntité;
