import { EntrepotExigence } from '@metier/nis2/entrepotExigence.js';

export class ChargeurExigences {
  constructor(private entrepôtExigence: EntrepotExigence) {}
  async charge() {
    return { exigences: await this.entrepôtExigence.parReferentiel('NIS2') };
  }
}
