import DOMPurify from 'isomorphic-dompurify';

import { libellesRegionsContacts } from '@metier/contacts/libellesRegions.js';
import { estCodeRegion } from '@metier/referentielRegions.js';

import { guidePresentation } from '../../presentation/guides/guidePresentation.js';
import type { ConfigurationServeur } from '../configurationServeur.js';

const contactsDe = async (entrepôt: ConfigurationServeur['entrepôtContact']) => ({
  regionaux: await entrepôt.régionaux(),
  sectoriels: await entrepôt.sectoriels(),
  nationaux: await entrepôt.nationaux(),
});

export const contenus = ({
  adaptateurEnvironnement,
  entrepôtContact,
  entrepôtArticle,
  entrepotFinancement,
  entrepotGuide,
}: ConfigurationServeur) => ({
  chargeContacts: () => contactsDe(entrepôtContact),
  async contacts(région?: string) {
    const code = région?.toUpperCase();
    if (code && !estCodeRegion(code)) return;
    return {
      contactsInitiaux: await contactsDe(entrepôtContact),
      regionInitiale: code ?? '',
      seo:
        code && estCodeRegion(code)
          ? {
              titre: `Contacts ${libellesRegionsContacts[code]} | MesServicesCyber`,
              nom: `Contacts ${libellesRegionsContacts[code]}`,
              description: `Des contacts cyber de proximité ${libellesRegionsContacts[code]} pour vous orienter et répondre à vos questions.`,
            }
          : undefined,
    };
  },
  async guide(id: string) {
    const guide = (await entrepotGuide.tous()).find((g) => g.id === id);
    if (!guide) return;
    const nom = guide.langue === 'EN' ? `${guide.nom} (EN)` : guide.nom;
    return {
      guideInitial: guidePresentation(adaptateurEnvironnement)(guide),
      seo: {
        titre: `${nom} | MesServicesCyber`,
        nom,
        description: DOMPurify.sanitize(guide.description, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] }),
      },
    };
  },
  async financement(id?: string) {
    if (!id)
      return { financementsInitiaux: (await entrepotFinancement.tous()).map((financement) => ({ ...financement })) };
    const financement = await entrepotFinancement.parId(Number(id));
    if (!financement) return;
    return {
      financementInitial: { ...financement },
      seo: {
        titre: `${financement.nom} | MesServicesCyber`,
        nom: financement.nom,
        description: `${financement.nom} (${financement.périmètresGéographiques})`,
      },
    };
  },
  articles: () => entrepôtArticle.tousLesArticlesDeBlog(),
  async article(slug: string) {
    const article = await entrepôtArticle.articleDeBlogParSlug(slug);
    if (!article) return;
    return {
      articlePréchargé: article,
      seo: { titre: `${article.titre} | MesServicesCyber`, nom: article.titre, description: article.description },
    };
  },
});
