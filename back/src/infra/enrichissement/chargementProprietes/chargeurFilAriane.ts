import { JSDOM } from 'jsdom';

export class ChargeurFilAriane {
  constructor() {}

  async charge(dom: JSDOM) {
    const donnees = dom.window.document.getElementById('donnees-fil-ariane')?.textContent;
    if (!donnees) {
      return;
    }
    const { feuille } = JSON.parse(donnees);
    return { feuille };
  }
}
