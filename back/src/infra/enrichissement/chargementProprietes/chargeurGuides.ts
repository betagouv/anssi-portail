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

  async charge(_dom: JSDOM, routeDemandée: string) {
    const guideTrouvé = await this.résolveurDePage.guide(routeDemandée);
    if (!guideTrouvé) {
      return;
    }

    const { guide, traduction, guidesDeMemesCollections } = guideTrouvé;
    const guideInitial = guidePresentation(this.adaptateurEnvironnement)(guide);
    return {
      guideInitial,
      cheminTraduction: traduction ? `/guides/${traduction.id}` : undefined,
      guidesDeMemesCollections: guidesDeMemesCollections.map(guidePresentation(this.adaptateurEnvironnement)),
    };
  }
}
