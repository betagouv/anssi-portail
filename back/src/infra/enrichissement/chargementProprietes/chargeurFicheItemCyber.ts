import { JSDOM } from 'jsdom';

import type { EntrepôtItemsCyber } from '@metier/items-cyber/entrepotItemsCyber.js';

import type { ChargeurDeProps } from './chargeurDeProps.js';

export class ChargeurFicheItemCyber implements ChargeurDeProps {
  constructor(private readonly entrepôtItemsCyber: EntrepôtItemsCyber) {}

  async charge(dom: JSDOM, routeDemandée: string) {
    const document = dom.window.document;
    if (!document.getElementById('fiche-item-cyber')) return;

    const chemin = routeDemandée.split('?', 1)[0];
    const nom = decodeURIComponent(chemin.split('/').at(-1) ?? '');
    const item = await this.entrepôtItemsCyber.parNom(nom);
    if (!item) return;

    return { item };
  }
}
