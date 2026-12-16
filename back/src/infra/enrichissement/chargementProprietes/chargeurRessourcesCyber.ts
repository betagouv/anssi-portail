import { JSDOM } from 'jsdom';

import { EntrepotGuide } from '@metier/entrepotGuide.js';
import type { EntrepôtItemsCyber } from '@metier/items-cyber/entrepotItemsCyber.js';

import { guidePresentation } from '../../../presentation/guides/guidePresentation.js';
import { AdaptateurEnvironnement } from '../../adaptateurEnvironnement.js';
import { ChargeurDeProps } from './chargeurDeProps.js';

export class ChargeurRessourcesCyber implements ChargeurDeProps {
  constructor(
    private readonly entrepôtItemsCyber: EntrepôtItemsCyber,
    private readonly entrepotGuide: EntrepotGuide,
    private readonly adaptateurEnvironnement: AdaptateurEnvironnement
  ) {}

  async charge(dom: JSDOM) {
    const script = dom.window.document.getElementById('donnees-items-cyber');
    if (!script?.textContent) {
      return;
    }

    const estCatalogue = Boolean(dom.window.document.getElementById('catalogue'));
    const guides = estCatalogue ? await this.entrepotGuide.tous() : [];
    const guidesAvecImages = guides.map(guidePresentation(this.adaptateurEnvironnement));

    const props = { itemsCyber: await this.entrepôtItemsCyber.tous(), guides: guidesAvecImages };
    script.textContent = JSON.stringify(props).replaceAll('<', '\\u003c');
    return props;
  }
}
