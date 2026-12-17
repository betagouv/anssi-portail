import { JSDOM } from 'jsdom';

import type { RésolveurDePage } from '../resolveurDePage.js';
import type { ChargeurDeProps } from './chargeurDeProps.js';

export class ChargeurItemCyber implements ChargeurDeProps {
  constructor(private readonly résolveurDePage: RésolveurDePage) {}

  async charge(_dom: JSDOM, routeDemandée: string) {
    const item = await this.résolveurDePage.itemsCyber(routeDemandée);
    if (!item) return;

    return { item };
  }
}
