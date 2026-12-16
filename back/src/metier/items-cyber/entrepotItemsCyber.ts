import type { ItemCyber } from './itemCyber.js';

export interface EntrepôtItemsCyber {
  tous(): Promise<ItemCyber[]>;
  parNom(nom: string): Promise<ItemCyber | undefined>;
}
