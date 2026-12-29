import { EntrepotGuide } from '@metier/entrepotGuide.js';

import { guidePresentation } from '../../../presentation/guides/guidePresentation.js';
import { AdaptateurEnvironnement } from '../../adaptateurEnvironnement.js';

export class ChargeurGuidesCatalogue {
  constructor(
    private readonly entrepotGuide: EntrepotGuide,
    private readonly adaptateurEnvironnement: AdaptateurEnvironnement
  ) {}

  async charge() {
    const guides = await this.entrepotGuide.tous();
    return {
      guides: guides.filter((guide) => guide.estPublie()).map(guidePresentation(this.adaptateurEnvironnement)),
    };
  }
}
