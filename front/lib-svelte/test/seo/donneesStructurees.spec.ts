import type { Component } from 'svelte';
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';

import { construitPage, type MétadonnéesSeo } from '@seo/donneesStructurees';
import Seo from '@seo/Seo.svelte';
import SeoCommun from '@seo/SeoCommun.svelte';
import SeoPage from '@seo/SeoPage.svelte';
import SeoSite from '@seo/SeoSite.svelte';

import Article from '../../src/article/Article.svelte';
import { Article as ModèleArticle } from '../../src/article/article.type';
import Catalogue from '../../src/catalogue/Catalogue.svelte';
import { DroitAcces, Typologie, type ItemCyber as DonnéesItemCyber } from '../../src/catalogue/Catalogue.types';
import { Langue } from '../../src/catalogue/Guide.types';
import CollectionGuides from '../../src/catalogue/guides/CollectionGuides.svelte';
import Guide from '../../src/catalogue/guides/Guide.svelte';
import ItemCyber from '../../src/catalogue/items-cyber/ItemCyber.svelte';
import ConseilsCyber from '../../src/conseils-cyber/ConseilsCyber.svelte';
import Contacts from '../../src/contacts/Contacts.svelte';
import DemandeAideMAC from '../../src/demande-aide-mon-aide-cyber/DemandeAideMAC.svelte';
import Financements from '../../src/financements/Financements.svelte';
import IntegrationWebc from '../../src/integration-webc/IntegrerWebC.svelte';
import Exposition from '../../src/mini-tests/exposition/ExpositionCyberattaques.svelte';
import LandingHameconnage from '../../src/mini-tests/hameconnage/LandingHameconnage.svelte';
import TestHameconnage from '../../src/mini-tests/hameconnage/TestHameconnage.svelte';
import TestMaturite from '../../src/mini-tests/maturite-cyber/questionnaire/TestMaturite.svelte';
import SessionGroupe from '../../src/mini-tests/maturite-cyber/session-groupe/SessionGroupe.svelte';
import MiniTests from '../../src/mini-tests/MiniTests.svelte';
import LandingReflexeCyber from '../../src/mini-tests/reflexe-cyber/LandingReflexeCyber.svelte';
import ParcoursReflexeCyber from '../../src/mini-tests/reflexe-cyber/moteur-de-jeu/ParcoursReflexeCyber.svelte';
import LandingVraiFaux from '../../src/mini-tests/vrai-faux/LandingVraiFaux.svelte';
import QuizVraiFaux from '../../src/mini-tests/vrai-faux/moteur-de-jeu/QuizVraiFaux.svelte';
import PageNis2 from '../../src/nis2/PageNis2.svelte';
import LandingCyberdepart from '../../src/parcours-securisation/LandingParcoursCyberdepart.svelte';
import LandingParcours from '../../src/parcours-securisation/LandingParcoursSecurisation.svelte';
import LandingComplet from '../../src/parcours-securisation/LandingParcoursSecurisationComplet.svelte';
import PresentationAssociations from '../../src/protection/associations/PresentationAssociations.svelte';
import PresentationCollectivites from '../../src/protection/collectivites/PresentationCollectivites.svelte';
import PresentationEntreprises from '../../src/protection/entreprises/PresentationEntreprises.svelte';

const métadonnées = (route: string): MétadonnéesSeo => ({
  url: new URL('https://example.test' + route),
  titre: 'Titre',
  description: 'Description',
  langue: 'fr',
});

const lisScripts = (head: string) =>
  [...head.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]));

const contexte = (route: string) =>
  new Map<string, unknown>([
    ['seo', métadonnées(route)],
    ['location', new URL('https://example.test' + route)],
  ]);

describe('Les données structurées rendues côté serveur', () => {
  it.each([true, false])(
    'rend le SEO commun avec les données du site selon le type de page (%s)',
    (avecDonnéesSite) => {
      const { head } = render(SeoCommun, { props: { avecDonnéesSite }, context: contexte('/partage-cyberdepart') });
      expect(head).toContain('<title>Titre | MesServicesCyber</title>');
      expect(head).toContain('rel="canonical" href="https://example.test/partage-cyberdepart"');
      expect(lisScripts(head)).toHaveLength(avecDonnéesSite ? 2 : 0);
    }
  );

  it.each([
    { environnement: 'production', noindex: false, robots: false },
    { environnement: 'production', noindex: true, robots: true },
    { environnement: 'demo', noindex: false, robots: true },
  ])('rend les métadonnées communes et respecte les règles d’indexation ($environnement, $noindex)', (cas) => {
    const { head } = render(SeoPage, {
      context: new Map([
        [
          'seo',
          {
            ...métadonnées('/partage-cyberdepart'),
            titre: 'Titre & partage',
            image: '/assets/images/banniere.png',
            verificationGoogle: 'verification',
            environnement: cas.environnement,
            noindex: cas.noindex,
          },
        ],
      ]),
    });
    expect(head).toContain('<title>Titre &amp; partage | MesServicesCyber</title>');
    expect(head).toContain('rel="canonical" href="https://example.test/partage-cyberdepart"');
    expect(head).toContain('property="og:image" content="https://example.test/assets/images/banniere.png"');
    expect(head).toContain('name="twitter:image" content="https://example.test/assets/images/banniere.png"');
    expect(head).toContain('name="google-site-verification" content="verification"');
    expect(head.includes('name="robots" content="noindex, nofollow"')).toBe(cas.robots);
  });

  it('conserve le noindex sans URL canonique ni URL de partage sur la page 404', () => {
    const seo = { ...métadonnées('/404.html'), environnement: 'production', noindex: true, pageIntrouvable: true };
    const { head } = render(SeoPage, { context: new Map([['seo', seo]]) });

    expect(head).toContain('name="robots" content="noindex, nofollow"');
    expect(head).not.toContain('rel="canonical"');
    expect(head).not.toContain('property="og:url"');
  });

  it('déclare le site et son éditeur avec des identifiants communs à toutes les pages', () => {
    const données = lisScripts(render(SeoSite, { context: contexte('/guides/guide') }).head);
    expect(données).toHaveLength(2);
    expect(données[0]).toMatchObject({
      '@type': 'GovernmentOrganization',
      '@id': 'https://example.test/#organization',
      logo: { url: 'https://example.test/assets/images/logo-anssi.svg' },
    });
    expect(données[1]).toMatchObject({
      '@type': 'WebSite',
      '@id': 'https://example.test/#website',
      url: 'https://example.test/',
      publisher: { '@id': 'https://example.test/#organization' },
    });
  });

  it('sérialise des scripts JSON-LD sans injection de balise', () => {
    const définition = {
      type: 'WebPage',
      entitéPrincipale: { '@type': 'Thing', name: '</script><script>interdit</script>' },
      filAriane: { feuille: 'Test' },
    } as const;
    const données = construitPage(métadonnées('/test'), définition);
    const { head } = render(Seo, {
      props: { donnéesStructurées: () => définition },
      context: new Map([['seo', métadonnées('/test')]]),
    });
    expect(lisScripts(head)).toEqual(données.map((donnée) => ({ '@context': 'https://schema.org', ...donnée })));
    expect(head).not.toContain('<title>');
    expect(head).not.toContain('name="description"');
    expect(head).not.toContain('rel="canonical"');
  });

  it('utilise les métadonnées spécifiques de la page pour le head et le JSON-LD', () => {
    const { head } = render(Seo, {
      props: {
        titre: 'Titre spécifique',
        cheminCanonique: '/page-canonique',
        description: 'Description spécifique',
        donnéesStructurées: () => ({ type: 'WebPage' as const }),
      },
      context: contexte('/test'),
    });
    expect(head).toContain('<title>Titre spécifique | MesServicesCyber</title>');
    expect(head).toContain('rel="canonical" href="https://example.test/page-canonique"');
    expect(head).toContain('property="og:url" content="https://example.test/page-canonique"');
    expect(head).toContain('name="description" content="Description spécifique"');
    expect(lisScripts(head)[0]).toMatchObject({
      name: 'Titre spécifique',
      description: 'Description spécifique',
      url: 'https://example.test/page-canonique',
      '@id': 'https://example.test/page-canonique#webpage',
    });
  });

  const item: DonnéesItemCyber = {
    id: '/services/mon-service',
    type: 'ItemCyber' as const,
    nom: 'Service',
    typologie: Typologie.SERVICE,
    description: 'Service cyber',
    droitsAcces: [DroitAcces.ACCES_LIBRE],
    titreHtml: 'Service',
    metaDescription: 'Description du service',
    modifiéLe: '2026-01-01',
    illustration: 'service.svg',
    sources: ['ANSSI'],
    contenuHtml: '',
    lienExterne: 'https://example.org',
  };

  it('déclare la fiche cyber et son service', () => {
    const { head } = render(ItemCyber, { props: { item }, context: contexte('/fiche-item-cyber') });
    const [page, filAriane, service] = lisScripts(head);
    expect(head).toContain('<title>Service | MesServicesCyber</title>');
    expect(head).toContain('rel="canonical" href="https://example.test/services/mon-service"');
    expect(head).toContain('property="og:url" content="https://example.test/services/mon-service"');
    expect(head).toContain('name="description" content="Description du service"');
    expect(page).toMatchObject({ name: 'Service', description: 'Description du service' });
    expect(page).toMatchObject({
      '@type': 'ItemPage',
      mainEntity: { '@id': 'https://example.test/services/mon-service#mainentity' },
    });
    expect(filAriane['@type']).toBe('BreadcrumbList');
    expect(service).toMatchObject({
      '@type': 'GovernmentService',
      availableChannel: { serviceUrl: new URL(item.lienExterne!).href },
    });
  });

  it('déclare les entrées préchargées du catalogue', () => {
    const { head } = render(Catalogue, {
      props: {
        itemsCyber: [item],
        guides: [],
        ordreParBesoin: { SECURISER: [item.id], ETRE_SENSIBILISE: [], SE_FORMER: [], REAGIR: [] },
      },
      context: contexte('/catalogue'),
    });
    const [page, , liste] = lisScripts(head);
    expect(page['@type']).toBe('CollectionPage');
    expect(liste).toMatchObject({ '@type': 'ItemList', numberOfItems: 1, itemListElement: [{ name: item.nom }] });
  });

  it('respecte l’ordre éditorial dans le HTML SSR et les données structurées du catalogue', () => {
    const autre = { ...item, id: '/services/autre', nom: 'Autre service' };
    const { head, body } = render(Catalogue, {
      props: {
        itemsCyber: [autre, item],
        guides: [],
        ordreParBesoin: {
          SECURISER: [item.id, autre.id],
          ETRE_SENSIBILISE: [],
          REAGIR: [],
          SE_FORMER: [],
        },
      },
      context: contexte('/catalogue'),
    });
    expect([...body.matchAll(/<dsfr-card\b[^>]*\bdata-cible="([^"]*)"/g)].map(([, nom]) => nom)).toEqual([
      autre.nom,
      item.nom,
    ]);
    expect(lisScripts(head)[2].itemListElement.map(({ name }: { name: string }) => name)).toEqual([
      autre.nom,
      item.nom,
    ]);
  });

  it('déclare les cinq mini-tests', () => {
    const { head, body } = render(MiniTests, { context: contexte('/faire-le-test') });
    const titres = [...body.matchAll(/<dsfr-card\b[^>]*\btitle="([^"]*)"/g)].map(([, titre]) => titre);
    expect(titres).toHaveLength(5);
    expect(titres.every((titre) => !titre.includes('&amp;'))).toBe(true);
    expect(titres[1]).toBe('Cyber\u00ADattaques\u00a0: saurez-vous démêler le vrai du faux\u00a0?');
    expect(lisScripts(head).find((donnée) => donnée['@type'] === 'ItemList')).toMatchObject({ numberOfItems: 5 });
  });

  it('déclare le quiz de la page Vrai-Faux', () => {
    const { head } = render(LandingVraiFaux, { context: contexte('/vrai-faux') });
    expect(lisScripts(head).find((donnée) => donnée['@type'] === 'Quiz')).toBeDefined();
  });

  const guide = {
    type: 'Guide' as const,
    id: 'devsecops',
    nom: 'DevSecOps',
    description: '<p>Guide</p>',
    langue: Langue.FR,
    collections: [],
    image: { petite: '/image.avif', grande: '/image.avif' },
    documents: [{ libelle: 'PDF', url: '/guide.pdf' }],
    dateMiseAJour: '2026-01-01T00:00:00Z',
    illustration: { petite: '/image.avif', grande: '/image.avif' },
    thematique: '',
    besoins: [],
    dateMiseAJourFormatee: '',
  };
  const financement = {
    id: 1,
    nom: 'Cyber PME',
    financeur: 'BPI France',
    typesDeFinancement: ['Formation'],
    entitésÉligibles: ['PME'],
    périmètresGéographiques: ['France'],
    régions: ['France'],
    objectifs: 'Objectif',
    opérationsÉligibles: '',
    bénéficiaires: '',
    montant: '',
    condition: '',
    sources: [],
    contact: '',
  };
  const article = {
    titre: 'Article',
    contenu: '<p>Contenu</p>',
    description: 'Description',
    dateDePublication: undefined,
    dateDeMiseÀJour: new Date('2026-01-01'),
    tableDesMatières: [],
  };

  it('rattache le guide à son document', () => {
    const route = '/guides/devsecops';
    const contexteGuide = contexte(route + '/?utm_source=test');
    contexteGuide.set('seo', métadonnées('/guides'));
    const { head } = render(Guide, { props: { guideInitial: guide }, context: contexteGuide });
    expect(head).toContain('rel="canonical" href="https://example.test' + route + '"');
    expect(head).toContain('property="og:url" content="https://example.test' + route + '"');
    const [page, , document] = lisScripts(head);
    expect(head).toContain('<title>DevSecOps | MesServicesCyber</title>');
    expect(head).toContain('name="description" content="Guide"');
    expect(head).not.toContain('hreflang=');
    expect(page).toMatchObject({ name: 'DevSecOps', description: 'Guide' });
    expect(page).toMatchObject({
      '@type': 'ItemPage',
      mainEntity: { '@id': 'https://example.test' + route + '#mainentity' },
    });
    expect(document).toMatchObject({
      '@type': 'DigitalDocument',
      hasPart: [{ url: 'https://example.test/guide.pdf' }],
    });
  });

  it('rend les liens et les données structurées d’une collection de guides côté serveur', () => {
    const chemin = '/guides/collections/essentiels';
    const collectionGuide = { nom: 'Les essentiels', libellé: 'Les essentiels', chemin };
    const { head, body } = render(CollectionGuides, {
      props: {
        collectionGuide,
        guidesCollection: [{ guide, traductionAnglaise: { ...guide, id: 'en-devsecops', langue: Langue.EN } }],
      },
      context: contexte(chemin),
    });
    expect(head).toContain(`rel="canonical" href="https://example.test${chemin}"`);
    expect(body).toContain('href="/guides/devsecops"');
    expect(body).toContain('(EN:');
    expect(body).toContain('href="/guides/en-devsecops"');
    expect(lisScripts(head).find((donnée) => donnée['@type'] === 'CollectionPage')).toMatchObject({
      mainEntity: { '@id': `https://example.test${chemin}#itemlist` },
    });
    expect(lisScripts(head).find((donnée) => donnée['@type'] === 'ItemList')).toMatchObject({
      numberOfItems: 2,
      itemListElement: [
        { url: 'https://example.test/guides/devsecops' },
        { url: 'https://example.test/guides/en-devsecops' },
      ],
    });
  });

  it('référence les traductions et les variantes linguistiques dans les deux sens', () => {
    const français = render(Guide, {
      props: { guideInitial: guide, cheminTraduction: '/guides/en-devsecops' },
      context: contexte('/guides/devsecops?utm_source=test'),
    });
    const anglais = render(Guide, {
      props: {
        guideInitial: { ...guide, id: 'en-devsecops', langue: Langue.EN },
        cheminTraduction: '/guides/devsecops',
      },
      context: contexte('/guides/en-devsecops/?utm_source=test'),
    });
    const liensAlternatifs = (head: string) => [...head.matchAll(/<link rel="alternate"[^>]+>/g)].map(([lien]) => lien);
    const variantes = [
      '<link rel="alternate" hreflang="fr" href="https://example.test/guides/devsecops"/>',
      '<link rel="alternate" hreflang="en" href="https://example.test/guides/en-devsecops"/>',
    ];
    expect(liensAlternatifs(français.head)).toEqual(variantes);
    expect(liensAlternatifs(anglais.head)).toEqual(variantes);
    expect(français.head).toContain('rel="canonical" href="https://example.test/guides/devsecops"');
    expect(anglais.head).toContain('rel="canonical" href="https://example.test/guides/en-devsecops"');
    expect(lisScripts(français.head)[2]).toMatchObject({
      workTranslation: { '@id': 'https://example.test/guides/en-devsecops#mainentity' },
    });
    expect(lisScripts(anglais.head)[2]).toMatchObject({
      translationOfWork: { '@id': 'https://example.test/guides/devsecops#mainentity' },
    });
  });

  it('déclare le financement et sa collection', () => {
    const contexteFinancement = contexte('/financements/1');
    contexteFinancement.set('seo', métadonnées('/financements'));
    const { head } = render(Financements, {
      props: { financementInitial: financement },
      context: contexteFinancement,
    });
    expect(head).toContain('<title>Cyber PME (France) | MesServicesCyber</title>');
    expect(head).toContain('rel="canonical" href="https://example.test/financements/1"');
    expect(head).toContain('property="og:url" content="https://example.test/financements/1"');
    expect(head).toContain('name="description" content="Cyber PME (France)"');
    expect(lisScripts(head)[0]).toMatchObject({ name: 'Cyber PME (France)', description: 'Cyber PME (France)' });
    expect(lisScripts(head)[2]).toMatchObject({
      '@type': 'FundingScheme',
      funder: { name: 'BPI France' },
      areaServed: ['France'],
    });
    const liste = render(Financements, {
      props: { financementsInitiaux: [financement] },
      context: contexte('/financements'),
    });
    expect(lisScripts(liste.head)[2]).toMatchObject({ '@type': 'ItemList', numberOfItems: 1 });
  });

  it('déclare un article de conseils cyber sans doublon', () => {
    const contexteArticle = contexte('/conseils-cyber/article');
    contexteArticle.set('seo', métadonnées('/conseils-cyber'));
    const conseil = render(ConseilsCyber, {
      props: { articlePréchargé: article },
      context: contexteArticle,
    });
    expect(conseil.head).toContain('<title>Article | MesServicesCyber</title>');
    expect(conseil.head).toContain('rel="canonical" href="https://example.test/conseils-cyber/article"');
    expect(conseil.head).toContain('property="og:url" content="https://example.test/conseils-cyber/article"');
    expect(conseil.head).toContain('name="description" content="Description"');
    expect(lisScripts(conseil.head)[0]).toMatchObject({ name: 'Article', description: 'Description' });
    expect(lisScripts(conseil.head)).toHaveLength(3);
    expect(lisScripts(conseil.head)[2]).toMatchObject({ '@type': 'BlogPosting', headline: 'Article' });
  });

  it('déclare le Kit Relais', () => {
    const kit = render(Article, {
      props: { articlePréchargé: new ModèleArticle(article) },
      context: contexte('/kit-relais'),
    });
    expect(kit.head).toContain('<title>Article | MesServicesCyber</title>');
    expect(kit.head).toContain('name="description" content="Description"');
    expect(lisScripts(kit.head)[0]).toMatchObject({ name: 'Article', description: 'Description' });
    expect(lisScripts(kit.head)[2]).toMatchObject({ '@type': 'Article', headline: 'Article' });
  });

  it('déclare la page des contacts', () => {
    const données = lisScripts(render(Contacts, { context: contexte('/contacts') }).head);
    expect(données.map((donnée) => donnée['@type'])).toEqual(['ContactPage', 'BreadcrumbList']);
    expect(données[0]).toMatchObject({ name: 'Titre', description: 'Description' });
  });

  it('déclare les contacts régionaux', () => {
    const contexteRégion = contexte('/contacts/fr-bre');
    contexteRégion.set('seo', métadonnées('/contacts'));
    const contactsInitiaux = {
      regionaux: { 'FR-BRE': { designation: 'région', COT: { nom: 'Contact', email: 'contact@example.org' } } },
      sectoriels: {},
      nationaux: [],
    };
    const région = render(Contacts, {
      props: { contactsInitiaux: contactsInitiaux as never, regionInitiale: 'FR-BRE' },
      context: contexteRégion,
    });
    expect(région.head).toContain('<title>Contacts de Bretagne | MesServicesCyber</title>');
    expect(région.body.replaceAll('<!---->', '')).toMatch(/<h1[^>]*>Contacts cyber de Bretagne<\/h1>/);
    expect(région.head).toContain('rel="canonical" href="https://example.test/contacts/fr-bre"');
    expect(région.head).toContain('property="og:url" content="https://example.test/contacts/fr-bre"');
    expect(région.head).toContain(
      'name="description" content="Des contacts cyber de proximité de Bretagne pour vous orienter et répondre à vos questions."'
    );
    expect(lisScripts(région.head)[0]).toMatchObject({ name: 'Contacts de Bretagne' });
    expect(lisScripts(région.head)[2]).toMatchObject({
      '@type': 'ItemList',
      itemListElement: [{ item: { '@type': 'ContactPoint' } }],
    });
  });

  it('déclare les dispositifs intégrables', () => {
    const { head, body } = render(IntegrationWebc, { context: contexte('/integrer-webc') });
    const titres = [...body.matchAll(/<button[^>]*class="[^"]*fr-accordion__btn[^"]*"[^>]*>([^<]*)<\/button>/g)].map(
      ([, titre]) => titre
    );
    expect(titres).toHaveLength(6);
    expect(titres.every((titre) => !titre.includes('&amp;'))).toBe(true);
    expect(titres[1]).toBe('Test • Cyber\u200battaques\u00a0: saurez-vous démêler le vrai du faux\u202f?');
    expect(lisScripts(head)[2]).toMatchObject({
      '@type': 'ItemList',
      numberOfItems: 6,
    });
  });

  const sujets = [
    ['/hameconnage', LandingHameconnage, 'Quiz'],
    ['/reflexes-cyber-en-ligne', LandingReflexeCyber, 'Quiz'],
    ['/parcours-securisation', LandingParcours, 'GovernmentService'],
    ['/parcours-cyberdepart', LandingCyberdepart, 'GovernmentService'],
    ['/parcours-securisation-complet', LandingComplet, 'GovernmentService'],
  ] as const;
  it.each(sujets)('déclare le sujet de %s', (route, composant, type) => {
    expect(
      lisScripts(render(composant as Component, { context: contexte(route) }).head).find(
        (donnée) => donnée['@type'] === type
      )
    ).toBeDefined();
  });

  it('référence le même quiz dans sa sous-page', () => {
    const { head } = render(QuizVraiFaux, { context: contexte('/vrai-faux/quiz') });
    expect(lisScripts(head)[0].mainEntity).toEqual({ '@id': 'https://example.test/vrai-faux#mainentity' });
  });

  it.each([
    ['/ressources/cyber-enjeux', Typologie.CONTENU, ['CreativeWork', 'LearningResource']],
    ['/ressources/reflexes-cyber', Typologie.CONTENU, ['CreativeWork', 'LearningResource']],
    ['/ressources/secnumedu', Typologie.OUTIL, 'GovernmentService'],
    ['/services/mooc-ebios-rm', Typologie.SERVICE, 'Course'],
    ['/services/pix', Typologie.SERVICE, 'Service'],
  ] as const)('décrit la nature de %s', (route, typologie, type) => {
    const service = { ...item, id: route, typologie, sources: route === '/services/pix' ? [] : ['ANSSI'] };
    const données = lisScripts(render(ItemCyber, { props: { item: service }, context: contexte(route) }).head);
    expect(données[2]['@type']).toEqual(type);
    if (route === '/services/pix') expect(données[2].provider).toBeUndefined();
  });

  it('déclare la liste des conseils cyber', () => {
    const { head } = render(ConseilsCyber, {
      props: { résumésPréchargés: [{ id: '1', slug: 'article', titre: 'Article' }] },
      context: contexte('/conseils-cyber'),
    });
    expect(lisScripts(head)[2]).toMatchObject({
      '@type': 'ItemList',
      numberOfItems: 1,
      itemListElement: [{ url: 'https://example.test/conseils-cyber/article' }],
    });
  });

  it.each([
    ['/test-maturite', TestMaturite, 'WebApplication'],
    ['/exposition', Exposition, 'WebApplication'],
  ] as const)('déclare le sujet de %s', (route, composant, type) => {
    expect(
      lisScripts(render(composant, { context: contexte(route) }).head).find((donnée) => donnée['@type'] === type)
    ).toBeDefined();
  });

  it.each([
    ['/hameconnage/test', TestHameconnage, '/hameconnage'],
    ['/reflexes-cyber-en-ligne/parcours', ParcoursReflexeCyber, '/reflexes-cyber-en-ligne'],
    ['/session-groupe', SessionGroupe, '/test-maturite'],
    ['/cyberdepart/diagnostic-gratuit', DemandeAideMAC, '/services/mon-aide-cyber'],
  ] as const)('référence le sujet partagé pour %s', (route, composant, sujet) => {
    expect(lisScripts(render(composant, { context: contexte(route) }).head)[0].mainEntity).toEqual({
      '@id': 'https://example.test' + sujet + '#mainentity',
    });
  });

  it.each([
    ['/entreprises', PresentationEntreprises],
    ['/associations', PresentationAssociations],
  ] as const)('déclare la page %s', (route, composant) => {
    expect(lisScripts(render(composant, { context: contexte(route) }).head)[0]['@type']).toBe('WebPage');
  });

  it('déclare la page collectivités', () => {
    const { head } = render(PresentationCollectivites, {
      props: { itemsCyber: [], guides: [] },
      context: contexte('/collectivites'),
    });
    expect(lisScripts(head)[0]['@type']).toBe('WebPage');
  });

  it('déclare la législation NIS2', () => {
    const { head } = render(PageNis2, {
      props: { itemsCyber: [], exigences: [], guides: [] },
      context: contexte('/nis2'),
    });
    expect(lisScripts(head)[2]).toMatchObject({ '@type': 'Legislation', legislationIdentifier: '2022/2555' });
  });
});
