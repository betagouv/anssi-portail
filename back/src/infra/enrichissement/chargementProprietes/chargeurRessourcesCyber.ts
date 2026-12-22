import { JSDOM } from 'jsdom';

import { collectionsGuidesDisponibles } from '@metier/collectionsGuides.js';
import { EntrepotGuide } from '@metier/entrepotGuide.js';
import type { EntrepôtItemsCyber } from '@metier/items-cyber/entrepotItemsCyber.js';

import { guidePresentation } from '../../../presentation/guides/guidePresentation.js';
import { AdaptateurEnvironnement } from '../../adaptateurEnvironnement.js';
import { ChargeurDeProps } from './chargeurDeProps.js';

const sélecteurComposants =
  '#catalogue, #collectivites, #page-directive-nis2, #favoris, #favoris-partages, #tableau-de-bord';

export class ChargeurRessourcesCyber implements ChargeurDeProps {
  constructor(
    private readonly entrepôtItemsCyber: EntrepôtItemsCyber,
    private readonly entrepotGuide: EntrepotGuide,
    private readonly adaptateurEnvironnement: AdaptateurEnvironnement
  ) {}

  async charge(dom: JSDOM) {
    const document = dom.window.document;
    const composants = document.querySelectorAll(sélecteurComposants);
    if (!composants.length) {
      return;
    }

    const estCatalogue = Boolean(document.getElementById('catalogue'));
    const guides = estCatalogue ? await this.entrepotGuide.tous() : [];
    const guidesAvecImages = guides
      .filter((guide) => guide.estPublie())
      .map(guidePresentation(this.adaptateurEnvironnement));

    const props = {
      itemsCyber: await this.entrepôtItemsCyber.tous(),
      guides: guidesAvecImages,
      ...(estCatalogue ? { collectionsGuides: collectionsGuidesDisponibles(guides) } : {}),
      ordreParBesoin: await this.entrepôtItemsCyber.ordreParBesoin(),
    };
    const propsSérialisées = JSON.stringify(props).replaceAll('<', '\\u003c');
    for (const composant of composants) composant.setAttribute('data-props', propsSérialisées);
    return props;
  }
}
