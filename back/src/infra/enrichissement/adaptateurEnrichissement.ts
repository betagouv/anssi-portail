import { JSDOM } from 'jsdom';
import { render } from 'svelte/server';

import { EntrepôtArticle } from '@metier/blog/entrepotArticle.js';
import { EntrepôtContact } from '@metier/contacts/entrepotContact.js';
import { EntrepotFinancement } from '@metier/entrepotFinancement.js';
import { EntrepotGuide } from '@metier/entrepotGuide.js';
import type { EntrepôtItemsCyber } from '@metier/items-cyber/entrepotItemsCyber.js';
import { EntrepotExigence } from '@metier/nis2/entrepotExigence.js';
import { Rapporteur } from '@metier/rapporteur.js';
import { FournisseurChemin } from '@api/fournisseurChemin.js';

import { AdaptateurEnvironnement } from '../adaptateurEnvironnement.js';
import { ChargeurFilAriane } from './chargementProprietes/chargeurFilAriane.js';
import { fabriqueChargeurs } from './chargeurs.js';
import { composantsAutorisés } from './composantsAutorises.genere.js';
import { PageIntrouvable } from './resolveurDePage.js';

type OptionsEnrichissement = {
  utilisateurConnecté?: boolean;
};

export interface AdaptateurEnrichissement {
  enrichisAvecComposants: (
    contenuPage: string,
    routeDemandée: string,
    options?: OptionsEnrichissement
  ) => Promise<string>;
}

class AdaptateurEnrichissementSvelte implements AdaptateurEnrichissement {
  constructor(
    private readonly adaptateurEnvironnement: AdaptateurEnvironnement,
    private readonly composantsAutorisés: string[],
    private readonly fournisseurDeChemin: FournisseurChemin,
    private readonly chargeurs: ReturnType<typeof fabriqueChargeurs>,
    private readonly rapporteur: Rapporteur
  ) {}

  async enrichisAvecComposants(
    contenuPage: string,
    routeDemandée: string,
    { utilisateurConnecté = false }: OptionsEnrichissement = {}
  ) {
    try {
      const dom = new JSDOM(contenuPage);
      const chemin = routeDemandée.split('?', 1)[0].replace(/\/$/, '') || '/';
      const document = dom.window.document;
      const cibleSeo = document.getElementById('seo-commun');
      const donnéesPage = cibleSeo?.dataset;
      const seo = this.construitMétadonnéesSeo(document, chemin, donnéesPage);
      const contexte = new Map<string, unknown>([['seo', seo]]);
      if (cibleSeo) {
        await this.injecteComposant(
          dom,
          routeDemandée,
          'seo-commun',
          { avecDonnéesSite: donnéesPage?.avecSite === 'true' },
          contexte
        );
        cibleSeo.remove();
        contenuPage = dom.serialize();
      }

      const props = await this.chargeProps(dom, chemin);
      document.body.toggleAttribute('data-utilisateur-connecte', utilisateurConnecté);
      const propsAvecEtat = { ...props, utilisateurConnecté };
      for (const nomComposant of this.composantsAutorisés) {
        await this.injecteComposant(dom, routeDemandée, nomComposant, propsAvecEtat, contexte);
      }

      for (const sélecteur of [
        'title',
        'link[rel="canonical"]',
        'meta[property="og:url"]',
        'meta[name="description"]',
        'meta[property="og:title"]',
        'meta[property="og:description"]',
        'meta[name="twitter:title"]',
        'meta[name="twitter:description"]',
      ]) {
        const balises = [...document.head.querySelectorAll(sélecteur)];
        balises.slice(0, -1).forEach((balise) => balise.remove());
      }

      return dom.serialize();
    } catch (e) {
      if (e instanceof PageIntrouvable) throw e;
      this.rapporteur.erreur(e, "Erreur lors de l'injection svelte");
      return contenuPage;
    }
  }

  private construitMétadonnéesSeo(document: Document, chemin: string, donnéesPage?: DOMStringMap) {
    const canonique = donnéesPage
      ? URL.parse(donnéesPage.chemin?.replace(/\/$/, '') || '/', this.adaptateurEnvironnement.urlBaseMSC())
      : URL.parse(document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? '');
    const url =
      canonique && ['http:', 'https:'].includes(canonique.protocol)
        ? canonique
        : URL.parse(chemin, this.adaptateurEnvironnement.urlBaseMSC());
    if (!url || !['http:', 'https:'].includes(url.protocol)) return;

    return {
      url,
      titre: donnéesPage?.titre ?? document.title,
      description:
        donnéesPage?.description ??
        document.querySelector('meta[name="description"]')?.getAttribute('content') ??
        undefined,
      langue: document.documentElement.lang || 'fr',
      image: donnéesPage?.image,
      pageIntrouvable: document.getElementById('404') !== null,
      noindex: donnéesPage?.noindex === 'true',
      environnement: process.env.APP_ENV,
      verificationGoogle: donnéesPage?.avecSite === 'true' ? process.env.GOOGLE_SEARCH_CONSOLE_VERIFICATION : undefined,
    };
  }

  private async chargeProps(dom: JSDOM, routeDemandée: string) {
    const document = dom.window.document;
    const ciblesRessources = document.querySelectorAll(
      '#catalogue, #collectivites, #page-directive-nis2, #favoris, #favoris-partages, #tableau-de-bord'
    );
    const filAriane = await new ChargeurFilAriane().charge(dom);
    const entête = document.getElementById('entete-site');
    const guides = document.getElementById('catalogue') ? await this.chargeurs.guidesCatalogue() : { guides: [] };
    const ressourcesCyber = ciblesRessources.length ? { ...guides, ...(await this.chargeurs.itemsCyber()) } : undefined;
    if (ressourcesCyber) {
      const données = JSON.stringify(ressourcesCyber).replaceAll('<', '\\u003c');
      for (const cible of ciblesRessources) cible.setAttribute('data-props', données);
    }

    return {
      ...filAriane,
      ...(entête && { sansMenu: entête.hasAttribute('data-sans-menu') }),
      ...ressourcesCyber,
      ...(await this.chargeurs.guide(routeDemandée)),
      ...(document.getElementById('page-directive-nis2') && (await this.chargeurs.exigences())),
      ...(await this.chargeurs.financements(routeDemandée)),
      ...(await this.chargeurs.contacts(routeDemandée)),
      ...(await this.chargeurs.article(routeDemandée)),
      ...(await this.chargeurs.itemCyber(routeDemandée)),
    };
  }

  private async injecteComposant(
    dom: JSDOM,
    routeDemandée: string,
    nomComposant: string,
    props: Record<string, unknown>,
    contexte: Map<string, unknown>
  ) {
    const divDInjection = dom.window.document.getElementById(nomComposant);
    if (!divDInjection) return;
    if (nomComposant === 'guide') {
      const { guideInitial, cheminTraduction, guidesDeMemesCollections } = props;
      divDInjection.setAttribute(
        'data-props',
        JSON.stringify({ guideInitial, cheminTraduction, guidesDeMemesCollections })
      );
    }
    const cheminDuComposant = this.fournisseurDeChemin.front.composantSvelteCompilé(nomComposant);
    const composantSvelte = await import(cheminDuComposant);
    const { head, body } = render(composantSvelte.default, {
      props,
      context: new Map<string, unknown>([
        ['location', new URL(`${this.adaptateurEnvironnement.urlBaseMSC()}${routeDemandée}`)],
        ...contexte,
      ]),
    });
    const [headDom] = dom.window.document.getElementsByTagName('head');
    if (headDom) {
      headDom.insertAdjacentHTML('beforeend', head.replaceAll('<style ', '<style nonce="%%NONCE%%" '));
    }
    divDInjection.innerHTML = body;
  }
}

export const fabriqueAdaptateurEnrichissement = async (
  adaptateurEnvironnement: AdaptateurEnvironnement,
  fournisseurDeChemin: FournisseurChemin,
  entrepotGuide: EntrepotGuide,
  entrepôtExigence: EntrepotExigence,
  entrepôtFinancement: EntrepotFinancement,
  entrepôtArticle: EntrepôtArticle,
  entrepôtContact: EntrepôtContact,
  entrepôtItemsCyber: EntrepôtItemsCyber,
  rapporteur: Rapporteur
): Promise<AdaptateurEnrichissement> => {
  const chargeurs = fabriqueChargeurs({
    adaptateurEnvironnement,
    entrepotGuide,
    entrepotExigence: entrepôtExigence,
    entrepotFinancement: entrepôtFinancement,
    entrepôtArticle,
    entrepôtContact,
    entrepôtItemsCyber,
  });

  return new AdaptateurEnrichissementSvelte(
    adaptateurEnvironnement,
    composantsAutorisés,
    fournisseurDeChemin,
    chargeurs,
    rapporteur
  );
};
