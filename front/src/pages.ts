import type { Component } from 'svelte';

import type { DonnéesInitiales } from './contratRendu';
import type { Page } from './page';

const déclarations = import.meta.glob<Page>('./**/*.page.ts', { eager: true, import: 'default' });
export const pages = new Map(Object.values(déclarations).map((page) => [page.slug, page]));
if (pages.size !== Object.keys(déclarations).length) throw new Error('Slug de page en double');

export async function préparePage({ slug, données }: DonnéesInitiales) {
  const page = pages.get(slug);
  if (!page) throw new Error('Page inconnue ' + slug);
  const Contenu = (await page.composant()).default as Component;
  return { page, Contenu, données };
}
