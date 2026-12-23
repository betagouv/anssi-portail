import { beforeEach, describe, expect, it, vi } from 'vitest';

import { EntrepôtItemsCyber } from '@metier/items-cyber/entrepotItemsCyber.js';
import { AdaptateurRenduPage, fabriqueAdaptateurRenduPage } from '@infra/enrichissement/adaptateurRenduPage.js';
import { fabriqueChargeurs, PageIntrouvable } from '@infra/enrichissement/chargeurs.js';
import { EntrepôtContactStatique } from '@infra/entrepotContactStatique.js';
import { EntrepôtItemsCyberStatique } from '@infra/items-cyber/entrepotItemsCyberStatique.js';

import { ConstructeurDArticleAvecToutesLesMétadonnées } from '../../api/blog/constructeurDeResumeDArticle.js';
import {
  configurationDeTestDuServeur,
  fauxAdaptateurEnvironnement,
  fauxFournisseurDeChemin,
} from '../../api/fauxObjets.js';
import { guideDevsecops } from '../../api/objetsPretsALEmploi.js';
import { EntrepôtArticleMémoire } from '../../persistance/entrepotArticleMemoire.js';
import { EntrepotExigenceMemoire } from '../../persistance/entrepotExigenceMemoire.js';
import { EntrepotFinancementMemoire } from '../../persistance/entrepotFinancementMemoire.js';
import { EntrepotGuideMemoire } from '../../persistance/entrepotGuideMemoire.js';

describe('Le rendu des pages', () => {
  const contexte = { location: new URL('https://example.test/'), nonce: 'test' };
  let adaptateurRenduPage: AdaptateurRenduPage;
  let entrepôtGuide: EntrepotGuideMemoire;
  let entrepôtFinancement: EntrepotFinancementMemoire;
  let entrepôtArticle: EntrepôtArticleMémoire;
  let entrepôtItemsCyber: EntrepôtItemsCyber;

  beforeEach(async () => {
    entrepôtGuide = new EntrepotGuideMemoire();
    entrepôtFinancement = new EntrepotFinancementMemoire();
    entrepôtArticle = new EntrepôtArticleMémoire();
    entrepôtItemsCyber = new EntrepôtItemsCyberStatique();
    vi.spyOn(fauxFournisseurDeChemin.front, 'serveur').mockReturnValue(
      new URL('./moteurFactice.ts', import.meta.url).href
    );
    adaptateurRenduPage = await fabriqueAdaptateurRenduPage({
      adaptateurEnvironnement: fauxAdaptateurEnvironnement,
      fournisseurChemin: fauxFournisseurDeChemin,
      entrepotGuide: entrepôtGuide,
      entrepotExigence: new EntrepotExigenceMemoire(),
      entrepotFinancement: entrepôtFinancement,
      entrepôtArticle,
      entrepôtContact: new EntrepôtContactStatique(),
      entrepôtItemsCyber,
    });
  });

  it('charge les données du catalogue dans l’ordre éditorial', async () => {
    await entrepôtGuide.ajoute(guideDevsecops());
    const chargeurs = fabriqueChargeurs({
      ...configurationDeTestDuServeur,
      entrepôtItemsCyber,
      entrepotGuide: entrepôtGuide,
    });
    const props = await chargeurs.catalogue();

    expect(props?.itemsCyber).toHaveLength(43);
    expect(props?.guides).toHaveLength(1);
    expect(props?.ordreParBesoin).toEqual(await entrepôtItemsCyber.ordreParBesoin());
    expect(props?.itemsCyber.slice(0, 3).map(({ id }) => id)).toEqual([
      '/ressources/reflexes-cyber',
      '/ressources/risques-cyber',
      '/services/mon-aide-cyber',
    ]);
    expect(props?.ordreParBesoin?.SECURISER.slice(0, 3)).toEqual([
      '/ressources/reflexes-cyber',
      '/services/mon-aide-cyber',
      '/services/mon-aide-cyber-aidants',
    ]);
  });
  it('transmet les items au tableau de bord sans charger les guides', async () => {
    const tous = vi.spyOn(entrepôtGuide, 'tous');
    const rendu = await adaptateurRenduPage.rend('/tableau-de-bord', contexte);
    expect(tous).not.toHaveBeenCalled();
    expect(JSON.parse(rendu)).toEqual({ itemsCyber: await entrepôtItemsCyber.tous() });
  });
  it('transmet le slug du conseil avec l’article préchargé', async () => {
    const slug = 'article-un';
    const article = new ConstructeurDArticleAvecToutesLesMétadonnées().avecLeSlug(slug).construis();
    await entrepôtArticle.ajoute(article);

    const rendu = await adaptateurRenduPage.rend('/conseils-cyber', contexte, { slug });

    expect(JSON.parse(rendu)).toMatchObject({ slug, articlePréchargé: { titre: article.titre } });
  });

  it.each([
    ['/guides', { slug: 'inconnu' }],
    ['/conseils-cyber', { slug: 'inconnu' }],
    ['/financements', { idFinancement: 987 }],
    ['/financements', { idFinancement: NaN }],
  ] as const)('signale une page introuvable pour %s', async (slug, paramètres) => {
    await expect(adaptateurRenduPage.rend(slug, contexte, paramètres)).rejects.toThrow(PageIntrouvable);
  });

  it.each([
    ['/guides', { slug: 'test' }],
    ['/conseils-cyber', { slug: 'article' }],
    ['/financements', { idFinancement: 42 }],
  ] as const)('propage les erreurs techniques du chargeur de %s', async (slug, paramètres) => {
    const erreur = new Error('lecture impossible');
    vi.spyOn(entrepôtGuide, 'tous').mockRejectedValue(erreur);
    vi.spyOn(entrepôtArticle, 'articleDeBlogParSlug').mockRejectedValue(erreur);
    vi.spyOn(entrepôtFinancement, 'parId').mockRejectedValue(erreur);

    await expect(adaptateurRenduPage.rend(slug, contexte, paramètres)).rejects.toBe(erreur);
  });
  it('rejette une page inconnue', async () => {
    await expect(adaptateurRenduPage.rend('/inconnue', contexte)).rejects.toThrow('Page inconnue');
  });
  it('réutilise la fiche déjà validée par la route', async () => {
    const parNom = vi.spyOn(entrepôtItemsCyber, 'parNom');
    const item = (await entrepôtItemsCyber.tous())[0];
    const rendu = await adaptateurRenduPage.rend('/fiche-item-cyber', contexte, { item });
    expect(parNom).not.toHaveBeenCalled();
    expect(JSON.parse(rendu).item).toEqual(item);
  });
});
