import { JSDOM } from 'jsdom';

import { guidePresentation } from '../../../presentation/guides/guidePresentation.js';
import { AdaptateurEnvironnement } from '../../adaptateurEnvironnement.js';
import { RésolveurDePage } from '../resolveurDePage.js';
import { ChargeurDeProps } from './chargeurDeProps.js';

export class ChargeurGuide implements ChargeurDeProps {
  constructor(
    private readonly résolveurDePage: RésolveurDePage,
    private readonly adaptateurEnvironnement: AdaptateurEnvironnement
  ) {}

  async charge(dom: JSDOM, routeDemandée: string) {
    const collectionTrouvée = await this.résolveurDePage.collectionGuides(routeDemandée);
    if (collectionTrouvée) {
      const props = {
        collectionGuide: collectionTrouvée.collection,
        guidesCollection: collectionTrouvée.guides.map(({ guide, traductionAnglaise }) => ({
          guide: { id: guide.id, nom: guide.nom, langue: guide.langue },
          traductionAnglaise: traductionAnglaise
            ? { id: traductionAnglaise.id, nom: traductionAnglaise.nom, langue: traductionAnglaise.langue }
            : undefined,
        })),
      };
      dom.window.document.getElementById('collection-guides')?.setAttribute('data-props', JSON.stringify(props));
      return props;
    }
    const guideTrouvé = await this.résolveurDePage.guide(routeDemandée);
    if (!guideTrouvé) {
      return;
    }

    const { guide, traduction, guidesDeMemesCollections, collectionsGuides } = guideTrouvé;
    const guideInitial = guidePresentation(this.adaptateurEnvironnement)(guide);
    return {
      guideInitial,
      cheminTraduction: traduction ? `/guides/${traduction.id}` : undefined,
      guidesDeMemesCollections: guidesDeMemesCollections.map(guidePresentation(this.adaptateurEnvironnement)),
      collectionsGuides,
    };
  }
}
