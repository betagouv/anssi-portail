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
import {
  AdaptateurDescription,
  DescriptionDArticle,
  DescriptionDeContactsRegion,
  DescriptionDeFinancement,
  DescriptionDeGuide,
  DescriptionDItemCyber,
} from './adaptateurDom/adaptateurDescription.js';
import { AdaptateurDom } from './adaptateurDom/adaptateurDom.js';
import {
  AdaptateurLienCanonique,
  LienCanoniqueItmesCyber,
  LienCanoniquePagesStatiques,
} from './adaptateurDom/adaptateurLienCanonique.js';
import { AdaptateurLiensSeo } from './adaptateurDom/adaptateurLiensSeo.js';
import {
  AdaptateurTitre,
  TitreDArticle,
  TitreDeContactsRegion,
  TitreDeFinancement,
  TitreDeGuide,
  TitreDItemCyber,
} from './adaptateurDom/adaptateurTitre.js';
import { ChargeurArticle } from './chargementProprietes/chargeurArticle.js';
import { ChargeurContacts } from './chargementProprietes/chargeurContacts.js';
import { ChargeurDeProps } from './chargementProprietes/chargeurDeProps.js';
import { ChargeurExigences } from './chargementProprietes/chargeurExigences.js';
import { ChargeurFilAriane } from './chargementProprietes/chargeurFilAriane.js';
import { ChargeurFinancements } from './chargementProprietes/chargeurFinancements.js';
import { ChargeurGuide } from './chargementProprietes/chargeurGuides.js';
import { ChargeurItemCyber } from './chargementProprietes/chargeurItemCyber.js';
import { ChargeurRessourcesCyber } from './chargementProprietes/chargeurRessourcesCyber.js';
import { composantsAutorisés } from './composantsAutorises.genere.js';
import { RésolveurDePage } from './resolveurDePage.js';

export interface AdaptateurEnrichissement {
  enrichisAvecComposants: (contenuPage: string, routeDemandée: string) => Promise<string>;
}

class AdaptateurEnrichissementSvelte implements AdaptateurEnrichissement {
  constructor(
    private readonly adaptateurEnvironnement: AdaptateurEnvironnement,
    private readonly composantsAutorisés: string[],
    private readonly fournisseurDeChemin: FournisseurChemin,
    private readonly chargeursDeProps: ChargeurDeProps[],
    private readonly adaptateursDom: AdaptateurDom[],
    private readonly rapporteur: Rapporteur
  ) {}

  async enrichisAvecComposants(contenuPage: string, routeDemandée: string) {
    try {
      const dom = new JSDOM(contenuPage);
      const chemin = routeDemandée.split('?', 1)[0].replace(/\/$/, '') || '/';
      const props = await this.chargeProps(dom, chemin);

      for (const adaptateur of this.adaptateursDom) {
        await adaptateur.adapte(dom, chemin);
      }

      const document = dom.window.document;
      const url = URL.parse(document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? '');
      const seo =
        url && ['http:', 'https:'].includes(url.protocol)
          ? {
              url,
              titre: document.title,
              description: document.querySelector('meta[name="description"]')?.getAttribute('content') ?? undefined,
              langue: document.documentElement.lang || 'fr',
            }
          : undefined;

      const contexte = new Map<string, unknown>([['seo', seo]]);
      for (const nomComposant of this.composantsAutorisés) {
        await this.injecteComposant(dom, routeDemandée, nomComposant, props, contexte);
      }

      for (const sélecteur of [
        'title',
        'meta[name="description"]',
        'meta[property="og:title"]',
        'meta[property="og:description"]',
        'meta[name="twitter:title"]',
        'meta[name="twitter:description"]',
      ]) {
        const balises = [...document.head.querySelectorAll(sélecteur)];
        balises.slice(0, -1).forEach((balise) => balise.remove());
      }

      new AdaptateurLiensSeo().adapte(dom);

      return dom.serialize();
    } catch (e) {
      this.rapporteur.erreur(e, "Erreur lors de l'injection svelte");
      return contenuPage;
    }
  }

  private async chargeProps(dom: JSDOM, routeDemandée: string) {
    let props: Record<string, unknown> = {};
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
    const cheminDuComposant = this.fournisseurDeChemin.jekyll.composantSvelteCompilé(nomComposant);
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
    new ChargeurRessourcesCyber(entrepôtItemsCyber, entrepotGuide, adaptateurEnvironnement),
    new ChargeurGuide(résolveurDePage, adaptateurEnvironnement),
    new ChargeurExigences(entrepôtExigence),
    new ChargeurFinancements(résolveurDePage, entrepôtFinancement),
    new ChargeurContacts(résolveurDePage, entrepôtContact),
    new ChargeurArticle(résolveurDePage, entrepôtArticle),
    new ChargeurItemCyber(résolveurDePage),
    new ChargeurFilAriane(),
  ];

  const adaptateursDom: AdaptateurDom[] = [
    new AdaptateurLienCanonique([new LienCanoniqueItmesCyber(résolveurDePage), new LienCanoniquePagesStatiques()]),
    new AdaptateurTitre([
      new TitreDItemCyber(résolveurDePage),
      new TitreDeGuide(résolveurDePage),
      new TitreDeFinancement(résolveurDePage),
      new TitreDeContactsRegion(résolveurDePage),
      new TitreDArticle(résolveurDePage),
    ]),
    new AdaptateurDescription([
      new DescriptionDItemCyber(résolveurDePage),
      new DescriptionDeGuide(résolveurDePage),
      new DescriptionDeFinancement(résolveurDePage),
      new DescriptionDeContactsRegion(résolveurDePage),
      new DescriptionDArticle(résolveurDePage),
    ]),
  ];

  return new AdaptateurEnrichissementSvelte(
    adaptateurEnvironnement,
    composantsAutorisés,
    fournisseurDeChemin,
    chargeursDeProps,
    adaptateursDom,
    rapporteur
  );
};
