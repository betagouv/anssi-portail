import { JSDOM } from 'jsdom';
import { compile } from 'svelte/compiler';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { EntrepôtItemsCyber } from '@metier/items-cyber/entrepotItemsCyber.js';
import {
  AdaptateurEnrichissement,
  fabriqueAdaptateurEnrichissement,
} from '@infra/enrichissement/adaptateurEnrichissement.js';
import { ChargeurRessourcesCyber } from '@infra/enrichissement/chargementProprietes/chargeurRessourcesCyber.js';
import { PageIntrouvable } from '@infra/enrichissement/resolveurDePage.js';
import { EntrepôtContactStatique } from '@infra/entrepotContactStatique.js';
import { EntrepôtItemsCyberStatique } from '@infra/items-cyber/entrepotItemsCyberStatique.js';

import { fauxAdaptateurEnvironnement, fauxFournisseurDeChemin } from '../../api/fauxObjets.js';
import { guideDevsecops } from '../../api/objetsPretsALEmploi.js';
import { EntrepôtArticleMémoire } from '../../persistance/entrepotArticleMemoire.js';
import { EntrepotExigenceMemoire } from '../../persistance/entrepotExigenceMemoire.js';
import { EntrepotFinancementMemoire } from '../../persistance/entrepotFinancementMemoire.js';
import { EntrepotGuideMemoire } from '../../persistance/entrepotGuideMemoire.js';

describe("L'adaptateur qui enrichie le html servi", () => {
  let rapporteur: { erreur: (erreur: unknown, message?: string) => void };
  let adaptateurEnrichissement: AdaptateurEnrichissement;
  let entrepôtGuide: EntrepotGuideMemoire;
  let entrepôtFinancement: EntrepotFinancementMemoire;
  let entrepôtArticle: EntrepôtArticleMémoire;
  let entrepôtItemsCyber: EntrepôtItemsCyber;

  beforeEach(async () => {
    rapporteur = { erreur: vi.fn() };
    entrepôtGuide = new EntrepotGuideMemoire();
    entrepôtFinancement = new EntrepotFinancementMemoire();
    entrepôtArticle = new EntrepôtArticleMémoire();
    entrepôtItemsCyber = new EntrepôtItemsCyberStatique();
    adaptateurEnrichissement = await fabriqueAdaptateurEnrichissement(
      fauxAdaptateurEnvironnement,
      fauxFournisseurDeChemin,
      entrepôtGuide,
      new EntrepotExigenceMemoire(),
      entrepôtFinancement,
      entrepôtArticle,
      new EntrepôtContactStatique(),
      entrepôtItemsCyber,
      rapporteur
    );
  });

  it.each([
    '/guides/inconnu',
    '/guides/collections/inconnue',
    '/conseils-cyber/inconnu',
    '/financements/987',
    '/financements/invalide',
  ])('signale une page introuvable pour %s', async (route) => {
    await expect(adaptateurEnrichissement.enrichisAvecComposants('<html></html>', route)).rejects.toThrow(
      PageIntrouvable
    );
    expect(rapporteur.erreur).not.toHaveBeenCalled();
  });

  it('transmet uniquement les guides publiés de la collection demandée', async () => {
    await entrepôtGuide.ajoute(guideDevsecops());
    const guideAutreCollection = guideDevsecops();
    guideAutreCollection.id = 'autre';
    guideAutreCollection.collections = ['Cryptographie'];
    await entrepôtGuide.ajoute(guideAutreCollection);
    const guideNonPublié = guideDevsecops();
    guideNonPublié.id = 'non-publie';
    guideNonPublié.dateMiseAJour = Temporal.Now.instant().add({ hours: 24 });
    await entrepôtGuide.ajoute(guideNonPublié);

    const composant = compile('<p>Collection</p>', { generate: 'server' }).js.code.replace(
      /from '(svelte[^']*)'/g,
      (_import, nom) => 'from ' + JSON.stringify(import.meta.resolve(nom))
    );
    vi.spyOn(fauxFournisseurDeChemin.jekyll, 'composantSvelteCompilé').mockReturnValue(
      'data:text/javascript,' + encodeURIComponent(composant)
    );
    const rendu = await adaptateurEnrichissement.enrichisAvecComposants(
      '<div id="collection-guides"></div>',
      '/guides/collections/essentiels'
    );
    const cible = new JSDOM(rendu).window.document.getElementById('collection-guides')!;
    const props = JSON.parse(cible.dataset.props!);
    expect(props.collectionGuide).toEqual({
      nom: 'Les essentiels',
      libellé: 'Les essentiels',
      chemin: '/guides/collections/essentiels',
    });
    expect(props.guidesCollection.map(({ guide }: { guide: { id: string } }) => guide.id)).toEqual(['devsecops']);
  });

  it('signale une erreur SSR et conserve le contenu original', async () => {
    const erreur = new Error('lecture impossible');
    vi.spyOn(entrepôtGuide, 'tous').mockRejectedValue(erreur);
    const contenu = '<html><body>Contenu original</body></html>';

    expect(await adaptateurEnrichissement.enrichisAvecComposants(contenu, '/guides/test')).toBe(contenu);
    expect(rapporteur.erreur).toHaveBeenCalledExactlyOnceWith(erreur, "Erreur lors de l'injection svelte");
  });

  it('conserve le head rendu côté serveur si le chargement des données de page échoue', async () => {
    const composant = compile(
      '<script>let { avecDonnéesSite } = $props();</script><svelte:head>{#if avecDonnéesSite}<meta name="test-seo" content="site" />{/if}</svelte:head>',
      { generate: 'server' }
    ).js.code.replace(/from '(svelte[^']*)'/g, (_import, nom) => 'from ' + JSON.stringify(import.meta.resolve(nom)));
    vi.spyOn(fauxFournisseurDeChemin.jekyll, 'composantSvelteCompilé').mockReturnValue(
      'data:text/javascript,' + encodeURIComponent(composant)
    );
    vi.spyOn(entrepôtGuide, 'tous').mockRejectedValue(new Error('lecture impossible'));
    const contenu =
      '<html><head><template id="seo-commun" data-avec-site="true"></template></head><body>Contenu original</body></html>';

    const rendu = await adaptateurEnrichissement.enrichisAvecComposants(contenu, '/guides/test');
    const { document } = new JSDOM(rendu).window;

    expect(document.head.querySelector('meta[name="test-seo"]')?.getAttribute('content')).toBe('site');
    expect(document.getElementById('seo-commun')).toBeNull();
    expect(document.body.textContent).toBe('Contenu original');
    expect(rapporteur.erreur).toHaveBeenCalledOnce();
  });

  it('transmet au navigateur les mêmes props que celles du rendu serveur', async () => {
    await entrepôtGuide.ajoute(guideDevsecops());
    const chargeur = new ChargeurRessourcesCyber(entrepôtItemsCyber, entrepôtGuide, fauxAdaptateurEnvironnement);
    const dom = new JSDOM('<div id="catalogue"></div>');

    const props = await chargeur.charge(dom);
    const { document } = new JSDOM(dom.serialize()).window;

    expect(props?.itemsCyber).toHaveLength(43);
    expect(props?.guides).toHaveLength(1);
    expect(props?.ordreParBesoin).toEqual(await entrepôtItemsCyber.ordreParBesoin());
    expect(props?.itemsCyber.slice(0, 3).map(({ id }) => id)).toEqual([
      '/ressources/reflexes-cyber',
      '/ressources/risques-cyber',
      '/services/mon-aide-cyber',
    ]);
    expect(props?.ordreParBesoin?.SECURISER.slice(0, 3)).toEqual([
      '/ressources/reflexes-cyber',
      '/services/mon-aide-cyber',
      '/services/mon-aide-cyber-aidants',
    ]);
    expect(JSON.parse(document.getElementById('catalogue')!.getAttribute('data-props')!)).toEqual(
      JSON.parse(JSON.stringify(props))
    );
  });

  it('transmet les items au tableau de bord sans charger les guides', async () => {
    const tousLesGuides = vi.spyOn(entrepôtGuide, 'tous');
    const dom = new JSDOM('<div id="tableau-de-bord"></div>');

    const rendu = await adaptateurEnrichissement.enrichisAvecComposants(dom.serialize(), '/tableau-de-bord');
    const cible = new JSDOM(rendu).window.document.getElementById('tableau-de-bord')!;

    expect(tousLesGuides).not.toHaveBeenCalled();
    expect(JSON.parse(cible.getAttribute('data-props')!)).toEqual({
      itemsCyber: await entrepôtItemsCyber.tous(),
      guides: [],
      ordreParBesoin: await entrepôtItemsCyber.ordreParBesoin(),
    });
  });

  const fabriqueHtmlFactice = (lienCanonique: string) => {
    return `
<!doctype html>
<html lang="en">
  <head>
    <link rel="canonical" href="${lienCanonique}">
    <title>titre</title>
    <link nonce="%%NONCE%%" />
    <meta name="description" content="description">
    <meta property="og:description" content="description">
    <meta property="og:title" content="titre">
    <meta property="og:url" content="${lienCanonique}">
    <meta name="twitter:description" content="description">
    <meta name="twitter:title" content="titre">
  </head>
  <body>
    Ce fichier est utilisé pour renvoyer un contenu HTML factice pour les tests.
    <script nonce="%%NONCE%%"></script>
    <script src="/un-script.js?version=%%VERSION%%"></script>
  </body>
</html>
      `;
  };

  describe('conserve les métadonnées Jekyll par défaut', () => {
    it('laisse la page /contacts inchangée', async () => {
      const htmlFactice = fabriqueHtmlFactice('http://localhost:3000/contacts');

      const rendu = await adaptateurEnrichissement.enrichisAvecComposants(htmlFactice, '/contacts');

      expect(rendu).toMatch(/<title>titre<\/title>/);
    });
  });

  it('construit le contexte SEO à partir des données de page sans lire les balises de métadonnées', async () => {
    const composant = `
      <script>
        import { getContext } from 'svelte';
        const { url, titre, description, noindex } = getContext('seo');
      </script>
      <svelte:head>
        <title>{titre}</title>
        <link rel="canonical" href={url.href} />
        <meta name="description" content={description} />
        {#if noindex}<meta name="robots" content="noindex, nofollow" />{/if}
      </svelte:head>`;
    const module = compile(composant, { generate: 'server' }).js.code.replace(
      /from '(svelte[^']*)'/g,
      (_import, nom) => 'from ' + JSON.stringify(import.meta.resolve(nom))
    );
    vi.spyOn(fauxFournisseurDeChemin.jekyll, 'composantSvelteCompilé').mockReturnValue(
      'data:text/javascript,' + encodeURIComponent(module)
    );
    const html = `<html><head><template id="seo-commun" data-chemin="/guides/" data-url-base="https://example.test" data-titre="Guides &amp; ressources" data-description="Description" data-noindex="true"></template></head><body></body></html>`;

    await entrepôtGuide.ajoute(guideDevsecops());
    const rendu = await adaptateurEnrichissement.enrichisAvecComposants(html, '/guides/devsecops?utm_source=exemple');
    const { document } = new JSDOM(rendu).window;

    expect(document.title).toBe('Guides & ressources');
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      'https://example.test/guides'
    );
    expect(document.head.querySelector('meta[name="description"]')?.getAttribute('content')).toBe('Description');
    expect(document.head.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex, nofollow');
    expect(document.getElementById('seo-commun')).toBeNull();
  });

  it.each([true, false])(
    'fusionne les métadonnées SSR avec Jekyll (canonique présente = %s)',
    async (avecCanonique) => {
      const composant = `
      <script>
        import { getContext } from 'svelte';
        const { url, titre } = getContext('seo');
      </script>
      <svelte:head>
        <title>Titre SSR</title>
        <link rel="canonical" href="http://localhost:3000/page-canonique" />
        <meta property="og:url" content="http://localhost:3000/page-canonique" />
        <meta property="og:title" content="Titre SSR" />
        <meta name="twitter:title" content="Titre SSR" />
        <meta name="description" content="Description SSR" />
        <meta property="og:description" content="Description SSR" />
        <meta name="twitter:description" content="Description SSR" />
        {@html '<script type="application/ld+json">' + JSON.stringify({ url: url.href, name: titre }) + '<' + '/script>'}
      </svelte:head>`;
      const module = compile(composant, { generate: 'server' }).js.code.replace(
        /from '(svelte[^']*)'/g,
        (_import, nom) => 'from ' + JSON.stringify(import.meta.resolve(nom))
      );
      vi.spyOn(fauxFournisseurDeChemin.jekyll, 'composantSvelteCompilé').mockReturnValue(
        'data:text/javascript,' + encodeURIComponent(module)
      );
      const html = fabriqueHtmlFactice('http://localhost:3000/catalogue')
        .replace('</body>', '<div id="catalogue"></div></body>')
        .replace('</head>', '<script type="application/ld+json">{"@type":"GovernmentOrganization"}</script></head>');
      const dom = new JSDOM(html);
      if (!avecCanonique) dom.window.document.querySelector('link[rel="canonical"]')?.remove();
      const rendu = await adaptateurEnrichissement.enrichisAvecComposants(dom.serialize(), '/catalogue');
      const { document } = new JSDOM(rendu).window;
      expect([...document.head.querySelectorAll('title')].map((balise) => balise.textContent)).toEqual(['Titre SSR']);
      expect(
        [...document.head.querySelectorAll('link[rel="canonical"]')].map((balise) => balise.getAttribute('href'))
      ).toEqual(['http://localhost:3000/page-canonique']);
      for (const [sélecteur, valeur] of [
        ['meta[property="og:title"]', 'Titre SSR'],
        ['meta[property="og:url"]', 'http://localhost:3000/page-canonique'],
        ['meta[name="twitter:title"]', 'Titre SSR'],
        ['meta[name="description"]', 'Description SSR'],
        ['meta[property="og:description"]', 'Description SSR'],
        ['meta[name="twitter:description"]', 'Description SSR'],
      ]) {
        expect([...document.head.querySelectorAll(sélecteur)].map((balise) => balise.getAttribute('content'))).toEqual([
          valeur,
        ]);
      }
      const scripts = [...document.head.querySelectorAll('script[type="application/ld+json"]')];
      expect(scripts.map((script) => JSON.parse(script.textContent!))).toEqual([
        { '@type': 'GovernmentOrganization' },
        {
          url: avecCanonique
            ? 'http://localhost:3000/catalogue'
            : `${fauxAdaptateurEnvironnement.urlBaseMSC()}/catalogue`,
          name: 'titre',
        },
      ]);
    }
  );

  it('conserve les métadonnées si la route utilise la mauvaise collection', async () => {
    vi.spyOn(fauxFournisseurDeChemin.jekyll, 'composantSvelteCompilé').mockReturnValue(
      'data:text/javascript,export default function Composant() {}'
    );
    const dom = new JSDOM(fabriqueHtmlFactice('http://localhost:3000/fiche-item-cyber'));
    dom.window.document.body.insertAdjacentHTML('beforeend', '<div id="fiche-item-cyber"></div>');

    const rendu = await adaptateurEnrichissement.enrichisAvecComposants(
      dom.serialize(),
      '/ressources/mon-service-securise'
    );
    const document = new JSDOM(rendu).window.document;

    expect(document.head.innerHTML).toBe(dom.window.document.head.innerHTML);
    expect(rapporteur.erreur).not.toHaveBeenCalled();
  });
});
