import type { EntrepôtItemsCyber } from '@metier/items-cyber/entrepotItemsCyber.js';

export class ChargeurItemsCyber {
  constructor(private readonly entrepôtItemsCyber: EntrepôtItemsCyber) {}

  async charge() {
    return {
      itemsCyber: await this.entrepôtItemsCyber.tous(),
      ordreParBesoin: await this.entrepôtItemsCyber.ordreParBesoin(),
    };
  }
}
