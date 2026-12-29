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
import { ChargeurArticle } from './chargementProprietes/chargeurArticle.js';
import { ChargeurContacts } from './chargementProprietes/chargeurContacts.js';
import { ChargeurDeProps } from './chargementProprietes/chargeurDeProps.js';
import { ChargeurExigences } from './chargementProprietes/chargeurExigences.js';
import { ChargeurFilAriane } from './chargementProprietes/chargeurFilAriane.js';
import { ChargeurFinancements } from './chargementProprietes/chargeurFinancements.js';
import { ChargeurGuide } from './chargementProprietes/chargeurGuides.js';
import { ChargeurGuidesCatalogue } from './chargementProprietes/chargeurGuidesCatalogue.js';
import { ChargeurItemCyber } from './chargementProprietes/chargeurItemCyber.js';
import { ChargeurItemsCyber } from './chargementProprietes/chargeurItemsCyber.js';
import { composantsAutorisés } from './composantsAutorises.genere.js';
import { PageIntrouvable, RésolveurDePage } from './resolveurDePage.js';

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
    private readonly chargeurItemsCyber: ChargeurItemsCyber,
    private readonly chargeurGuidesCatalogue: ChargeurGuidesCatalogue,
    private readonly chargeursDeProps: ChargeurDeProps[],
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
    const guides = document.getElementById('catalogue') ? await this.chargeurGuidesCatalogue.charge() : { guides: [] };
    const ressourcesCyber = ciblesRessources.length
      ? { ...guides, ...(await this.chargeurItemsCyber.charge()) }
      : undefined;
    if (ressourcesCyber) {
      const données = JSON.stringify(ressourcesCyber).replaceAll('<', '\\u003c');
      for (const cible of ciblesRessources) cible.setAttribute('data-props', données);
    }

    const entête = document.getElementById('entete-site');
    let props: Record<string, unknown> = {
      ...ressourcesCyber,
      ...(entête && { sansMenu: entête.hasAttribute('data-sans-menu') }),
    };
    for (const chargeur of this.chargeursDeProps) {
      const partiel = await chargeur.charge(dom, routeDemandée);
      if (partiel) props = { ...props, ...partiel };
    }
    return props;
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
  const résolveurDePage = new RésolveurDePage(entrepotGuide, entrepôtFinancement, entrepôtArticle, entrepôtItemsCyber);

  const chargeursDeProps: ChargeurDeProps[] = [
    new ChargeurGuide(résolveurDePage, adaptateurEnvironnement),
    new ChargeurExigences(entrepôtExigence),
    new ChargeurFinancements(résolveurDePage, entrepôtFinancement),
    new ChargeurContacts(résolveurDePage, entrepôtContact),
    new ChargeurArticle(résolveurDePage, entrepôtArticle),
    new ChargeurItemCyber(résolveurDePage),
    new ChargeurFilAriane(),
  ];

  return new AdaptateurEnrichissementSvelte(
    adaptateurEnvironnement,
    composantsAutorisés,
    fournisseurDeChemin,
    new ChargeurItemsCyber(entrepôtItemsCyber),
    new ChargeurGuidesCatalogue(entrepotGuide, adaptateurEnvironnement),
    chargeursDeProps,
    rapporteur
  );
};
