import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';

import { construitPage, type MétadonnéesSeo } from '@seo/donneesStructurees';
import DonneesStructurees from '@seo/DonneesStructurees.svelte';

const métadonnées = (route: string): MétadonnéesSeo => ({
  url: new URL('https://example.test' + route),
  titre: 'Titre | MesServicesCyber',
  description: 'Description',
  langue: 'fr',
});

const lisScripts = (head: string) =>
  [...head.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]));

describe('Les données structurées rendues côté serveur', () => {
  it('sérialise des scripts JSON-LD sans injection de balise', () => {
    const définition = {
      type: 'WebPage',
      entitéPrincipale: { '@type': 'Thing', name: '</script><script>interdit</script>' },
      filAriane: { feuille: 'Test' },
    } as const;
    const données = construitPage(métadonnées('/test'), définition);
    const { head } = render(DonneesStructurees, {
      props: { définit: () => définition },
      context: new Map([['seo', métadonnées('/test')]]),
    });
    expect(lisScripts(head)).toEqual(données.map((donnée) => ({ '@context': 'https://schema.org', ...donnée })));
  });
});
