import { JSDOM } from 'jsdom';

import fiches from '@anssi-portail/msc/fiches.json' with { type: 'json' };

import { EntrepotGuide } from '@metier/entrepotGuide.js';

import { guidePresentation } from '../../../presentation/guides/guidePresentation.js';
import { AdaptateurEnvironnement } from '../../adaptateurEnvironnement.js';
import { ChargeurDeProps } from './chargeurDeProps.js';

export class ChargeurRessourcesCyber implements ChargeurDeProps {
  constructor(
    private readonly entrepotGuide: EntrepotGuide,
    private readonly adaptateurEnvironnement: AdaptateurEnvironnement
  ) {}

  async charge(dom: JSDOM) {
    const script = dom.window.document.getElementById('donnees-items-cyber');
    const donnees = script?.textContent;
    if (!script || !donnees) {
      return;
    }

    const { repartition } = JSON.parse(donnees);
    const itemsCyber = Object.entries(fiches).map(([id, fiche]) => ({
      id,
      nom: fiche.nom,
      typologie: fiche.typologie,
      illustration: fiche.illustration,
      description: fiche.description,
      ...('avecFicheDetaillee' in fiche && fiche.avecFicheDetaillee ? { lienInterne: id } : {}),
      lienExterne: 'lien' in fiche ? fiche.lien : '',
      sources: fiche.sources,
      droitsAcces: fiche.droitsAcces,
    }));
    script.textContent = JSON.stringify({ itemsCyber, repartition }).replaceAll('<', '\\u003c');
    const guides = await this.entrepotGuide.tous();
    const guidesAvecImages = guides.map(guidePresentation(this.adaptateurEnvironnement));

    return { itemsCyber, guides: guidesAvecImages, repartition };
  }
}
