import { JSDOM } from 'jsdom';
import type { Knex } from 'knex';

const versAncre = (html: string) =>
  html.replace(/<msc-lien\b[^>]*>\s*<\/msc-lien\s*>/gi, (balise) => {
    const fragment = JSDOM.fragment(balise);
    const lien = fragment.firstElementChild!;
    const ancre = fragment.ownerDocument.createElement('a');
    ancre.className = 'fr-link lien-contenu';
    if (lien.hasAttribute('neutre')) ancre.classList.add('fr-link--neutral');
    ancre.setAttribute('href', lien.getAttribute('href') ?? '');
    ancre.textContent = lien.getAttribute('libelle') ?? '';
    if (lien.hasAttribute('blank')) {
      ancre.setAttribute('target', '_blank');
      ancre.setAttribute('rel', 'noopener external');
      ancre.setAttribute('title', `${ancre.textContent} - nouvelle fenêtre`);
    }
    return ancre.outerHTML;
  });

const versLien = (html: string) =>
  html.replace(/<a\b[^>]*>[\s\S]*?<\/a\s*>/gi, (balise) => {
    const fragment = JSDOM.fragment(balise);
    const ancre = fragment.firstElementChild!;
    if (!ancre.classList.contains('lien-contenu')) return balise;
    const lien = fragment.ownerDocument.createElement('msc-lien');
    lien.setAttribute('href', ancre.getAttribute('href') ?? '');
    lien.setAttribute('libelle', ancre.textContent ?? '');
    if (ancre.classList.contains('fr-link--neutral')) lien.setAttribute('neutre', '');
    if (ancre.getAttribute('target') === '_blank') lien.setAttribute('blank', '');
    return versAncre(lien.outerHTML) === balise ? lien.outerHTML : balise;
  });

async function convertisContenus(knex: Knex, motif: string, convertis: (html: string) => string) {
  // Plusieurs procédures peuvent partager le même id_mesure. Cibler la valeur complète du champ.
  for (const [table, colonne] of [
    ['mesures', 'explications'],
    ['mesures', 'action_prioritaire'],
    ['procedures', 'note'],
  ]) {
    const contenus = await knex(table).distinct().whereILike(colonne, motif).pluck<string[]>(colonne);
    for (const contenu of contenus) {
      await knex(table).where(colonne, contenu).update(colonne, convertis(contenu));
    }
  }

  const procédures = await knex<{ etapes: string[] }>('procedures')
    .distinct('etapes')
    .whereRaw('etapes::text ILIKE ?', [motif]);
  for (const { etapes } of procédures) {
    await knex('procedures')
      .where('etapes', JSON.stringify(etapes))
      .update({ etapes: JSON.stringify(etapes.map(convertis)) });
  }
}

export async function up(knex: Knex): Promise<void> {
  await convertisContenus(knex, '%<msc-lien%', versAncre);
}

export async function down(knex: Knex): Promise<void> {
  await convertisContenus(knex, '%lien-contenu%', versLien);
}
