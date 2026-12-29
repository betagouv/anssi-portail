import { afterEach, describe, expect, it, vi } from 'vitest';

import { rendPage } from '../src/serveur';

describe('Le document du portail', () => {
  const contexte = { location: new URL('https://example.test/contacts/fr-bre'), nonce: 'test-nonce' };
  const contacts = {
    slug: '/contacts',
    données: { contactsInitiaux: { regionaux: {}, sectoriels: {}, nationaux: [] } },
  } as const;
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it.each([
    ['123456789abcdef', '12345678'],
    [undefined, '1'],
  ])('versionne le script client avec le commit %s', async (commit, version) => {
    vi.stubEnv('CC_COMMIT_ID', commit);
    const html = await rendPage(contexte, contacts);
    expect(html).toContain(`client.js?version=${version}"`);
  });

  it('charge le client depuis Vite sans modifier l’origine canonique', async () => {
    const html = await rendPage({ ...contexte, origineVite: 'http://192.168.1.42:3100' }, contacts);
    expect(html).toContain('src="http://192.168.1.42:3100/src/client.ts"');
    expect(html).toContain('rel="canonical" href="https://example.test/contacts/fr-bre"');
  });

  it.each([true, false])('rend la navigation selon la session connectée (%s)', async (utilisateurConnecté) => {
    const html = await rendPage({ ...contexte, utilisateurConnecté }, contacts);
    expect(html.includes('data-utilisateur-connecte')).toBe(utilisateurConnecté);
    expect(html.includes('id="navigation"')).toBe(!utilisateurConnecté);
  });

  it('rend les métadonnées de la page de contacts', async () => {
    const html = await rendPage(contexte, contacts);
    expect(html).toContain('<title>Contacts utiles | MesServicesCyber</title>');
    expect(html.match(/<title>/g)).toHaveLength(1);
    expect(html.match(/rel="canonical"/g)).toHaveLength(1);
    expect(html).toContain('GovernmentOrganization');
    expect(html).toContain('WebSite');
    expect(html).toContain('nonce="test-nonce"');
    expect(html).toContain('rel="canonical" href="https://example.test/contacts/fr-bre"');
  });
  it('rend une seule fois les métadonnées complétées par le contenu', async () => {
    const html = await rendPage(
      { ...contexte, location: new URL('https://example.test/conseils-cyber/exemple') },
      {
        slug: '/conseils-cyber',
        données: {
          slug: 'exemple',
          articlePréchargé: { titre: 'Article', description: 'Description', contenu: '', tableDesMatières: [] },
        },
      }
    );
    expect(html.match(/<title>.*?<\/title>/g)).toEqual(['<title>Article | MesServicesCyber</title>']);
    expect(html).toContain('property="og:title" content="Article | MesServicesCyber"');
    expect(html).toContain('rel="canonical" href="https://example.test/conseils-cyber/exemple"');
  });

  it('rend la page 500 avec le layout du site et un lien pour réessayer', async () => {
    const html = await rendPage(contexte, { slug: '/500', données: {} });
    expect(html).toContain('id="entete-site"');
    expect(html).toContain('Une erreur est survenue');
    expect(html).toContain('href=""');
    expect(html).toContain('Réessayer');
    expect(html).toContain('id="pied-de-page"');
    expect(html).not.toContain('rel="canonical"');
    expect(html).not.toContain('property="og:url"');
  });

  it('échappe les données publiques du navigateur', async () => {
    const html = await rendPage(contexte, {
      slug: '/connexion',
      données: { texte: '</script><script>injection' },
    });
    expect(html).not.toContain('<script>injection');
    expect(html).toContain('\\u003c/script>');
  });
  it('rend la redirection et les métadonnées de partage Cyberdépart', async () => {
    const html = await rendPage(contexte, { slug: '/partage-cyberdepart', données: {} });
    expect(html).toContain('http-equiv="refresh" content="1; url=/parcours-securisation-complet"');
    expect(html).toContain('href="/parcours-securisation-complet"');
    expect(html).toContain('name="robots" content="noindex, nofollow"');
    expect(html).toContain(
      'property="og:image" content="https://example.test/assets/images/banniere-cyberdepart-generique.png"'
    );
    expect(html).toContain('donnees-page');
  });
  it('attend le prénom avant d’afficher le titre du tableau de bord', async () => {
    const html = await rendPage(contexte, { slug: '/tableau-de-bord', données: { itemsCyber: [] } });
    expect(html).not.toMatch(/<h1\b/);
  });
  it('attend de connaître les droits avant de refuser la gestion des guides', async () => {
    const html = await rendPage(contexte, { slug: '/gestion-guides', données: {} });
    expect(html).toMatch(/<h1[^>]*>Gestion des guides<\/h1>/);
    expect(html).not.toContain('droits nécessaires');
    expect(html).not.toContain('Rechercher un guide');
  });
});
