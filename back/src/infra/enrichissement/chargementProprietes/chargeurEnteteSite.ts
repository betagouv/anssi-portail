import { JSDOM } from 'jsdom';

import { ChargeurDeProps } from './chargeurDeProps.js';

export class ChargeurEnteteSite implements ChargeurDeProps {
  async charge(dom: JSDOM) {
    const entête = dom.window.document.getElementById('entete-site');
    if (!entête) return;
    return {
      sansMenu: entête.hasAttribute('data-sans-menu'),
      sansNavigation: entête.hasAttribute('data-sans-navigation'),
    };
  }
}
