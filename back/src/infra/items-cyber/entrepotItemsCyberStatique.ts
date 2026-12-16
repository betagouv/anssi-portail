import { readdirSync, readFileSync } from 'node:fs';
import { findPackageJSON } from 'node:module';
import { dirname, join } from 'node:path';
import { parse } from 'yaml';

import type { EntrepôtItemsCyber } from '@metier/items-cyber/entrepotItemsCyber.js';
import type { ItemCyber } from '@metier/items-cyber/itemCyber.js';

import { schémaDonnéesItemCyber } from './itemCyber.schema.js';

const typologieParDossier = {
  contenus: 'contenu',
  outils: 'outil',
  services: 'service',
} as const satisfies Record<string, ItemCyber['typologie']>;

export class EntrepôtItemsCyberStatique implements EntrepôtItemsCyber {
  private readonly items: Map<string, ItemCyber>;

  constructor() {
    this.items = this.chargeItems();
  }

  async tous() {
    return [...this.items.values()];
  }

  async parNom(nom: string) {
    return this.items.get(nom);
  }

  private chargeItems = () => {
    const manifeste = findPackageJSON(import.meta.url);
    if (!manifeste) throw new Error('Impossible de trouver le manifeste du back');
    const racine = join(dirname(manifeste), 'src', 'infra', 'items-cyber');
    const fichiers = Object.entries(typologieParDossier).flatMap(([dossier, typologie]) =>
      readdirSync(join(racine, dossier))
        .filter((nom) => nom.endsWith('.yml'))
        .map((fichier) => ({ fichier, chemin: join(racine, dossier, fichier), typologie }))
    );
    fichiers.sort(
      (a, b) =>
        Number(b.typologie === 'service') - Number(a.typologie === 'service') || a.fichier.localeCompare(b.fichier)
    );

    const items = new Map<string, ItemCyber>();
    for (const { fichier, chemin, typologie } of fichiers) {
      const nom = fichier.slice(0, -4);
      const id = `/${typologie === 'service' ? 'services' : 'ressources'}/${nom}`;

      const données = schémaDonnéesItemCyber.parse(parse(readFileSync(chemin, 'utf8')));
      if (items.has(nom) || (données.lienInterne && données.lienInterne !== id)) {
        throw new Error(`Identifiant d’item cyber incohérent ou dupliqué : ${fichier}`);
      }
      items.set(nom, { id, ...données, typologie, type: 'ItemCyber' });
    }
    return items;
  };
}
