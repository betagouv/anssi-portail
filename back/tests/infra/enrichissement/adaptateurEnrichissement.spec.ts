import { JSDOM } from 'jsdom';
import { compile } from 'svelte/compiler';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { EntrepôtItemsCyber } from '@metier/items-cyber/entrepotItemsCyber.js';
import {
  AdaptateurEnrichissement,
  fabriqueAdaptateurEnrichissement,
} from '@infra/enrichissement/adaptateurEnrichissement.js';
import { ChargeurRessourcesCyber } from '@infra/enrichissement/chargementProprietes/chargeurRessourcesCyber.js';
import { EntrepôtContactStatique } from '@infra/entrepotContactStatique.js';
import { EntrepôtItemsCyberStatique } from '@infra/items-cyber/entrepotItemsCyberStatique.js';

import { ConstructeurDArticleAvecToutesLesMétadonnées } from '../../api/blog/constructeurDeResumeDArticle.js';
import { fauxAdaptateurEnvironnement, fauxFournisseurDeChemin } from '../../api/fauxObjets.js';
import { financementCyberPME, guideDevsecops, kitRelais } from '../../api/objetsPretsALEmploi.js';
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

  it('signale une erreur SSR et conserve le contenu original', async () => {
    const erreur = new Error('lecture impossible');
    vi.spyOn(entrepôtGuide, 'tous').mockRejectedValue(erreur);
    const contenu = '<html><body>Contenu original</body></html>';

    expect(await adaptateurEnrichissement.enrichisAvecComposants(contenu, '/guides/test')).toBe(contenu);
    expect(rapporteur.erreur).toHaveBeenCalledExactlyOnceWith(erreur, "Erreur lors de l'injection svelte");
  });

  it('transmet au navigateur les mêmes props que celles du rendu serveur', async () => {
    await entrepôtGuide.ajoute(guideDevsecops());
    const chargeur = new ChargeurRessourcesCyber(entrepôtItemsCyber, entrepôtGuide, fauxAdaptateurEnvironnement);
    const dom = new JSDOM('<div id="catalogue"></div>');

    const props = await chargeur.charge(dom);
    const { document } = new JSDOM(dom.serialize()).window;

    expect(props?.itemsCyber).toHaveLength(43);
    expect(props?.guides).toHaveLength(1);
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

  describe('sait modifier le lien canonique', () => {
    it.each([true, false])('renseigne og:url pour une fiche avec balise canonique = %s', async (avecCanonique) => {
      const dom = new JSDOM(fabriqueHtmlFactice('http://localhost:3000/fiche-item-cyber'));
      if (!avecCanonique) dom.window.document.querySelector('link[rel="canonical"]')?.remove();

      const rendu = await adaptateurEnrichissement.enrichisAvecComposants(
        dom.serialize(),
        '/Services/%6Don-service-securise/?utm_source=catalogue'
      );
      const document = new JSDOM(rendu).window.document;
      const chemin = '/services/mon-service-securise';
      const canonique = document.querySelector('link[rel="canonical"]');
      const ogUrl = document.querySelector('meta[property="og:url"]')?.getAttribute('content');

      if (avecCanonique) {
        expect(canonique?.getAttribute('href')).toBe(`http://localhost:3000${chemin}`);
        expect(ogUrl).toBe(`http://localhost:3000${chemin}`);
      } else {
        expect(canonique).toBeNull();
        expect(ogUrl).toBe(chemin);
      }
    });

    it("lorsqu'on sert une page financement", async () => {
      const htmlFactice = fabriqueHtmlFactice('http://localhost:3000/financements');

      const rendu = await adaptateurEnrichissement.enrichisAvecComposants(htmlFactice, '/financements/1');

      expect(rendu).toMatch(/<link rel="canonical" href="http:\/\/localhost:3000\/financements\/1">/);
      expect(rendu).toMatch(/<meta property="og:url" content="http:\/\/localhost:3000\/financements\/1">/);
    });

    it("lorsqu'on sert une page de guide", async () => {
      const htmlFactice = fabriqueHtmlFactice('http://localhost:3000/guides');

      const rendu = await adaptateurEnrichissement.enrichisAvecComposants(htmlFactice, '/guides/identifiant-dun-guide');

      expect(rendu).toMatch(/<link rel="canonical" href="http:\/\/localhost:3000\/guides\/identifiant-dun-guide">/);
      expect(rendu).toMatch(
        /<meta property="og:url" content="http:\/\/localhost:3000\/guides\/identifiant-dun-guide">/
      );
    });

    it("lorsqu'on sert un article", async () => {
      const htmlFactice = fabriqueHtmlFactice('http://localhost:3000/conseils-cyber');

      const rendu = await adaptateurEnrichissement.enrichisAvecComposants(
        htmlFactice,
        '/conseils-cyber/slug-article-1'
      );

      expect(rendu).toMatch(/<link rel="canonical" href="http:\/\/localhost:3000\/conseils-cyber\/slug-article-1">/);
      expect(rendu).toMatch(
        /<meta property="og:url" content="http:\/\/localhost:3000\/conseils-cyber\/slug-article-1">/
      );
    });
  });

  describe('sait modifier le lien canonique et le titre des contacts régionaux', () => {
    it('lorsqu’on sert la page des contacts de Bretagne', async () => {
      const htmlFactice = fabriqueHtmlFactice('http://localhost:3000/contacts');

      const rendu = await adaptateurEnrichissement.enrichisAvecComposants(htmlFactice, '/contacts/fr-bre');

      expect(rendu).toMatch(/<link rel="canonical" href="http:\/\/localhost:3000\/contacts\/fr-bre">/);
      expect(rendu).toMatch(/<title>Contacts de Bretagne \| MesServicesCyber<\/title>/);
    });

    it('laisse la page /contacts inchangée', async () => {
      const htmlFactice = fabriqueHtmlFactice('http://localhost:3000/contacts');

      const rendu = await adaptateurEnrichissement.enrichisAvecComposants(htmlFactice, '/contacts');

      expect(rendu).toMatch(/<title>titre<\/title>/);
    });
  });

  describe('sait modifier le titre', () => {
    it("lorsqu'on sert une page de guide", async () => {
      await entrepôtGuide.ajoute(guideDevsecops());
      const htmlFactice = fabriqueHtmlFactice('http://localhost:3000/guides');

      const rendu = await adaptateurEnrichissement.enrichisAvecComposants(htmlFactice, '/guides/devsecops');

      expect(rendu).toMatch(/<title>DevSecOps | MesServicesCyber<\/title>/);
      expect(rendu).toMatch(/<meta property="og:title" content="DevSecOps | MesServicesCyber">/);
      expect(rendu).toMatch(/<meta name="twitter:title" content="DevSecOps | MesServicesCyber">/);
    });

    it("lorsqu'on sert une page de financement", async () => {
      await entrepôtFinancement.ajoute(financementCyberPME);
      const htmlFactice = fabriqueHtmlFactice('http://localhost:3000/financements');

      const rendu = await adaptateurEnrichissement.enrichisAvecComposants(htmlFactice, '/financements/1');

      expect(rendu).toMatch(/<title>Cyber PME | MesServicesCyber<\/title>/);
      expect(rendu).toMatch(/<meta property="og:title" content="Cyber PME | MesServicesCyber">/);
      expect(rendu).toMatch(/<meta name="twitter:title" content="Cyber PME | MesServicesCyber">/);
    });

    it("lorsqu'on sert un article", async () => {
      const article = new ConstructeurDArticleAvecToutesLesMétadonnées().avecLeSlug('slug-article-1').construis();
      await entrepôtArticle.ajoute(article);
      const htmlFactice = fabriqueHtmlFactice('http://localhost:3000/conseils-cyber');

      const rendu = await adaptateurEnrichissement.enrichisAvecComposants(
        htmlFactice,
        '/conseils-cyber/slug-article-1'
      );

      expect(rendu).toMatch(/<title>Le titre de l'article 1 | MesServicesCyber<\/title>/);
      expect(rendu).toMatch(/<meta property="og:title" content="Le titre de l'article 1 | MesServicesCyber">/);
      expect(rendu).toMatch(/<meta name="twitter:title" content="Le titre de l'article 1 | MesServicesCyber">/);
    });
  });

  it('injecte les données structurées déclarées dans le head SSR après résolution des métadonnées', async () => {
    const item = (await entrepôtItemsCyber.parNom('mon-service-securise'))!;
    const composant = `
      <script>
        import { getContext } from 'svelte';
        const { url, titre } = getContext('seo');
      </script>
      <svelte:head>
        {@html '<script type="application/ld+json">' + JSON.stringify({ url: url.href, name: titre }) + '<' + '/script>'}
      </svelte:head>`;
    const module = compile(composant, { generate: 'server' }).js.code.replace(
      /from '(svelte[^']*)'/g,
      (_import, nom) => 'from ' + JSON.stringify(import.meta.resolve(nom))
    );
    vi.spyOn(fauxFournisseurDeChemin.jekyll, 'composantSvelteCompilé').mockReturnValue(
      'data:text/javascript,' + encodeURIComponent(module)
    );
    const html = fabriqueHtmlFactice('http://localhost:3000/fiche-item-cyber')
      .replace('</body>', '<div id="fiche-item-cyber"></div></body>')
      .replace('</head>', '<script type="application/ld+json">{"@type":"GovernmentOrganization"}</script></head>');
    const rendu = await adaptateurEnrichissement.enrichisAvecComposants(html, item.id);
    const scripts = [...new JSDOM(rendu).window.document.head.querySelectorAll('script[type="application/ld+json"]')];
    expect(scripts.map((script) => JSON.parse(script.textContent!))).toEqual([
      { '@type': 'GovernmentOrganization' },
      { url: 'http://localhost:3000' + item.id, name: item.titreHtml + ' | MesServicesCyber' },
    ]);
  });

  it.each([true, false])('enrichit le JSON-LD d’une fiche avec un fil d’Ariane complet = %s', async (filComplet) => {
    const item = (await entrepôtItemsCyber.parNom('mon-service-securise'))!;
    const entrées = filComplet ? '[{},{},{"name":"Fiche"}]' : '[{}]';
    const filAriane = `{"@type": "BreadcrumbList", "itemListElement": ${entrées}}`;
    const organisation = '{"@type": "Organization", "name": "ANSSI"}';
    const html = `
      ${filComplet ? '<link rel="canonical" href="http://localhost:3000/fiche-item-cyber">' : ''}
      <script type="application/ld+json">{"@type":"GovernmentService"}</script>
      <script type="application/ld+json">${filAriane}</script>
      <script type="application/ld+json">${organisation}</script>
    `;

    const rendu = await adaptateurEnrichissement.enrichisAvecComposants(html, item.id);
    const scripts = new JSDOM(rendu).window.document.querySelectorAll('script[type="application/ld+json"]');
    expect(JSON.parse(scripts[0].textContent ?? '{}')).toMatchObject({
      name: item.nom,
      url: filComplet ? `http://localhost:3000${item.id}` : item.id,
    });
    if (filComplet) {
      expect(JSON.parse(scripts[1].textContent ?? '{}').itemListElement[2].name).toBe(item.nom);
    } else {
      expect(scripts[1].textContent).toBe(filAriane);
    }
    expect(scripts[2].textContent).toBe(organisation);
  });

  describe('sait modifier la description', () => {
    it('renseigne les métadonnées SEO d’une fiche item cyber', async () => {
      vi.spyOn(fauxFournisseurDeChemin.jekyll, 'composantSvelteCompilé').mockReturnValue(
        'data:text/javascript,export default function Composant() {}'
      );
      const item = (await entrepôtItemsCyber.parNom('mon-service-securise'))!;
      const description = item.metaDescription;
      const titre = `${item.titreHtml} | MesServicesCyber`;
      const dom = new JSDOM(fabriqueHtmlFactice('http://localhost:3000/fiche-item-cyber'));
      dom.window.document.body.innerHTML += '<div id="fiche-item-cyber"></div>';
      dom.window.document.head.innerHTML += `
        <script type="application/ld+json">{"@type":"GovernmentService"}</script>
        <script type="application/ld+json">{"@type":"BreadcrumbList","itemListElement":[{},{},{"name":"Fiche"}]}</script>
      `;
      const rendu = await adaptateurEnrichissement.enrichisAvecComposants(
        dom.serialize(),
        '/Services/%6Don-service-securise/?utm_source=catalogue'
      );
      const document = new JSDOM(rendu).window.document;
      const urlCanonique = `http://localhost:3000${item.id}`;
      expect(description).toBeTruthy();
      expect(document.title).toBe(titre);
      expect(rendu).toContain(`<meta property="og:title" content="${titre}">`);
      expect(rendu).toContain(`<meta name="twitter:title" content="${titre}">`);
      expect(rendu).toContain(`<link rel="canonical" href="${urlCanonique}">`);
      expect(rendu).toContain(`<meta property="og:url" content="${urlCanonique}">`);
      expect(rendu).toContain(`<meta name="description" content="${description}">`);
      expect(rendu).toContain(`<meta property="og:description" content="${description}">`);
      expect(rendu).toContain(`<meta name="twitter:description" content="${description}">`);
      const [service, filAriane] = [...document.querySelectorAll('script[type="application/ld+json"]')].map((script) =>
        JSON.parse(script.textContent ?? '{}')
      );
      expect(service).toEqual({
        '@type': 'GovernmentService',
        name: item.nom,
        description: item.description,
        url: urlCanonique,
        availableChannel: { '@type': 'ServiceChannel', serviceUrl: item.lienExterne },
      });
      expect(filAriane.itemListElement[2].name).toBe(item.nom);
    });

    it('enrichit le titre d’une fiche à partir de la route seule', async () => {
      const item = (await entrepôtItemsCyber.parNom('mon-service-securise'))!;
      const rendu = await adaptateurEnrichissement.enrichisAvecComposants(
        fabriqueHtmlFactice('http://localhost:3000/fiche-item-cyber'),
        item.id
      );

      expect(new JSDOM(rendu).window.document.title).toBe(`${item.titreHtml} | MesServicesCyber`);
    });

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

    it("lorsqu'on sert une page de guide", async () => {
      await entrepôtGuide.ajoute(guideDevsecops());
      const htmlFactice = fabriqueHtmlFactice('http://localhost:3000/guides');

      const rendu = await adaptateurEnrichissement.enrichisAvecComposants(htmlFactice, '/guides/devsecops');

      expect(rendu).toMatch(
        /<meta name="description" content="Les Essentiels de l’ANSSI visent à éclairer l’ensemble de nos lecteurs, quel que soit leur niveau de connaissance technique, sur les grands enjeux de la cybersécurité. Ils reflètent le point de vue de l’agence au moment de leur publication et ne se positionnent pas comme des documents de recommandations détaillées, comme nos guides. Il s’agit plutôt de l’énonciation de bonnes pratiques indépendantes pouvant être mises en place de façon complémentaire. Ces recommandations sont susceptibles d’être mises à jour régulièrement suivant l’évolution de la menace, des technologies utilisées, de nos retours d’expérience, etc.">/
      );
      expect(rendu).toMatch(
        /<meta property="og:description" content="Les Essentiels de l’ANSSI visent à éclairer l’ensemble de nos lecteurs, quel que soit leur niveau de connaissance technique, sur les grands enjeux de la cybersécurité. Ils reflètent le point de vue de l’agence au moment de leur publication et ne se positionnent pas comme des documents de recommandations détaillées, comme nos guides. Il s’agit plutôt de l’énonciation de bonnes pratiques indépendantes pouvant être mises en place de façon complémentaire. Ces recommandations sont susceptibles d’être mises à jour régulièrement suivant l’évolution de la menace, des technologies utilisées, de nos retours d’expérience, etc.">/
      );
      expect(rendu).toMatch(
        /<meta name="twitter:description" content="Les Essentiels de l’ANSSI visent à éclairer l’ensemble de nos lecteurs, quel que soit leur niveau de connaissance technique, sur les grands enjeux de la cybersécurité. Ils reflètent le point de vue de l’agence au moment de leur publication et ne se positionnent pas comme des documents de recommandations détaillées, comme nos guides. Il s’agit plutôt de l’énonciation de bonnes pratiques indépendantes pouvant être mises en place de façon complémentaire. Ces recommandations sont susceptibles d’être mises à jour régulièrement suivant l’évolution de la menace, des technologies utilisées, de nos retours d’expérience, etc.">/
      );
    });

    it("lorsqu'on sert une page de financement", async () => {
      await entrepôtFinancement.ajoute(financementCyberPME);
      const htmlFactice = fabriqueHtmlFactice('http://localhost:3000/financements');

      const rendu = await adaptateurEnrichissement.enrichisAvecComposants(htmlFactice, '/financements/1');

      expect(rendu).toMatch(/<meta name="description" content="Cyber PME \(France\)">/);
      expect(rendu).toMatch(/<meta property="og:description" content="Cyber PME \(France\)">/);
      expect(rendu).toMatch(/<meta name="twitter:description" content="Cyber PME \(France\)">/);
    });

    it("lorsqu'on sert un article de blog", async () => {
      const article = new ConstructeurDArticleAvecToutesLesMétadonnées()
        .avecLeSlug('slug-article-1')
        .avecLaDescription("La description de l'article 1")
        .construis();
      await entrepôtArticle.ajoute(article);
      const htmlFactice = fabriqueHtmlFactice('http://localhost:3000/conseils-cyber');

      const rendu = await adaptateurEnrichissement.enrichisAvecComposants(
        htmlFactice,
        '/conseils-cyber/slug-article-1'
      );

      expect(rendu).toMatch(/<meta name="description" content="La description de l'article 1">/);
      expect(rendu).toMatch(/<meta property="og:description" content="La description de l'article 1">/);
      expect(rendu).toMatch(/<meta name="twitter:description" content="La description de l'article 1">/);
    });

    it("lorsqu'on sert l'article kit relais", async () => {
      vi.spyOn(entrepôtArticle, 'kitRelais').mockResolvedValue({
        ...kitRelais,
        description: 'La description du kit relais !',
      });
      const htmlFactice = fabriqueHtmlFactice('http://localhost:3000/kit-relais');

      const rendu = await adaptateurEnrichissement.enrichisAvecComposants(htmlFactice, '/kit-relais');

      expect(rendu).toMatch(/<meta name="description" content="La description du kit relais !">/);
      expect(rendu).toMatch(/<meta property="og:description" content="La description du kit relais !">/);
      expect(rendu).toMatch(/<meta name="twitter:description" content="La description du kit relais !">/);
    });
  });
});
