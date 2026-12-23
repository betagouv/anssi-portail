import type { RenduSvelte } from '../../../../front/src/contratRendu.js';

export const pages: RenduSvelte['pages'] = new Map([
  ['/tableau-de-bord', { slug: '/tableau-de-bord', route: 'connectée', chargeurs: ['itemsCyber'] }],
  ['/conseils-cyber', { slug: '/conseils-cyber', route: { type: 'personnalisée' }, chargeurs: ['article'] }],
  ['/financements', { slug: '/financements', route: { type: 'personnalisée' }, chargeurs: ['financements'] }],
  ['/guides', { slug: '/guides', route: { type: 'personnalisée' }, chargeurs: ['guide'] }],
  ['/fiche-item-cyber', { slug: '/fiche-item-cyber', route: { type: 'personnalisée' }, chargeurs: ['itemCyber'] }],
]);
export const rendPage: RenduSvelte['rendPage'] = async (_contexte, état) => JSON.stringify(état.données);
