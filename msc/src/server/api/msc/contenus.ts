import DOMPurify from 'isomorphic-dompurify';

import { libellesRegionsContacts } from '@metier/contacts/libellesRegions.js';
import { estCodeRegion } from '@metier/referentielRegions.js';
import { RetourArticleDonné } from '@bus/evenements/retourArticleDonne.js';
import { valideLeCorpsJSON } from '@http/corpsJson.js';

import type { ConfigurationServeur } from '../../configurationServeur.js';
import { guidePresentation } from '../../presentation/guides/guidePresentation.js';
import { schemaRessourceRetourArticle } from '../blog/ressourceRetourArticle.schema.js';
import { schemaRessourceGuides } from '../guides/ressourceGuides.schema.js';
import { schemaParametersRessourceGuidesMemesCollections } from '../guides/ressourceGuidesMemesCollections.schema.js';

const contactsDe = async (entrepôt: ConfigurationServeur['entrepôtContact']) => ({
  regionaux: await entrepôt.régionaux(),
  sectoriels: await entrepôt.sectoriels(),
  nationaux: await entrepôt.nationaux(),
});

export const contenus = ({
  adaptateurEnvironnement,
  busEvenements,
  entrepôtContact,
  entrepôtArticle,
  entrepotFinancement,
  entrepotGuide,
  entrepotGuideTravail,
}: ConfigurationServeur) => ({
  chargeContacts: () => contactsDe(entrepôtContact),
  guidesPubliés: async (mode: string[]) => {
    const paramètres = schemaRessourceGuides.safeParse({ query: { mode: mode.length > 1 ? mode : mode[0] } });
    if (!paramètres.success) return;
    const entrepôt = paramètres.data.query.mode === 'travail' ? entrepotGuideTravail : entrepotGuide;
    return (await entrepôt.tous()).filter((guide) => guide.estPublie()).map(guidePresentation(adaptateurEnvironnement));
  },
  guidesDeMêmesCollections: async (slug: string) => {
    if (!schemaParametersRessourceGuidesMemesCollections.safeParse({ slug }).success) return;
    const guide = await entrepotGuide.parId(slug);
    if (!guide) return;
    return (await guide.deMemesCollections(entrepotGuide)).map(guidePresentation(adaptateurEnvironnement));
  },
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
    const guide = await entrepotGuide.parId(id);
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
  async financement(id: string) {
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
  async commenteArticle(requête: Request, slug: string) {
    const validation = await valideLeCorpsJSON(requête, schemaRessourceRetourArticle);
    if ('erreur' in validation) return validation.erreur;
    if (!(await entrepôtArticle.articleDeBlogExiste(slug))) return new Response('Not Found', { status: 404 });

    const { retour, commentaire } = validation.données;
    await busEvenements.publie(new RetourArticleDonné({ slug, retour, ...(retour === 'NEGATIF' && { commentaire }) }));
    return new Response(null, { status: 201 });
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
