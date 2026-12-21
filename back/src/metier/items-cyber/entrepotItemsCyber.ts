import type { BesoinCyber } from '../besoinCyber.js';
import type { ItemCyber } from './itemCyber.js';

export type OrdreParBesoin = Record<BesoinCyber, string[]>;

export interface EntrepôtItemsCyber {
  tous(): Promise<ItemCyber[]>;
  parNom(nom: string): Promise<ItemCyber | undefined>;
  ordreParBesoin(): Promise<OrdreParBesoin>;
}
