import { readdirSync, readFileSync } from 'node:fs';
import { findPackageJSON } from 'node:module';
import { dirname, join } from 'node:path';
import { parse } from 'yaml';
import { z } from 'zod';

import { besoinsCyber } from '@metier/besoinCyber.js';
import type { EntrepôtItemsCyber, OrdreParBesoin } from '@metier/items-cyber/entrepotItemsCyber.js';
import type { ItemCyber } from '@metier/items-cyber/itemCyber.js';

import { schémaDonnéesItemCyber } from './itemCyber.schema.js';

const typologieParDossier = {
  contenus: 'contenu',
  outils: 'outil',
  services: 'service',
} as const satisfies Record<string, ItemCyber['typologie']>;

const schémaOrdreParBesoin = z.record(z.enum([...besoinsCyber, 'TOUS']), z.array(z.string()));

export class EntrepôtItemsCyberStatique implements EntrepôtItemsCyber {
  private readonly items: Map<string, ItemCyber>;
  private readonly ordre: OrdreParBesoin;

  constructor() {
    const manifeste = findPackageJSON(import.meta.url);
    if (!manifeste) throw new Error('Impossible de trouver le manifeste du back');
    const racine = join(dirname(manifeste), 'src', 'infra', 'items-cyber');
    const fichiers = Object.entries(typologieParDossier).flatMap(([dossier, typologie]) =>
      readdirSync(join(racine, dossier))
        .filter((nom) => nom.endsWith('.yml'))
        .map((fichier) => ({ fichier, chemin: join(racine, dossier, fichier), typologie }))
    );
    fichiers.sort((a, b) => a.fichier.localeCompare(b.fichier));

    const items = new Map<string, ItemCyber>();
    for (const { fichier, chemin, typologie } of fichiers) {
      const nom = fichier.slice(0, -4);
      const id = `/${typologie === 'service' ? 'services' : 'ressources'}/${nom}`;

      const données = schémaDonnéesItemCyber.parse(parse(readFileSync(chemin, 'utf8')));
      if (items.has(nom)) {
        throw new Error(`Identifiant d’item cyber dupliqué : ${fichier}`);
      }
      items.set(nom, {
        id,
        ...données,
        typologie,
        type: 'ItemCyber',
      });
    }

    const { TOUS, ...ordre } = schémaOrdreParBesoin.parse(parse(readFileSync(join(racine, 'catalogue.yml'), 'utf8')));
    const résousItems = (besoin: string, noms: string[]) => {
      if (new Set(noms).size !== noms.length) {
        throw new Error(`Items cyber dupliqués pour ${besoin}`);
      }
      return noms.map((nom) => {
        const item = items.get(nom);
        if (!item) throw new Error(`Item cyber inconnu pour ${besoin} : ${nom}`);
        return [nom, item] as const;
      });
    };
    this.items = new Map([...résousItems('TOUS', TOUS), ...items]);
    for (const besoin of besoinsCyber) {
      ordre[besoin] = résousItems(besoin, ordre[besoin]).map(([, item]) => item.id);
    }
    this.ordre = ordre;
  }

  async ordreParBesoin() {
    return this.ordre;
  }

  async tous() {
    return [...this.items.values()];
  }

  async parNom(nom: string) {
    return this.items.get(nom);
  }
}
