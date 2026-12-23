<script lang="ts">
  import PageCrisp from '@lab-anssi/ui-kit/composants/blog/PageCrisp.svelte';
  import { onMount } from 'svelte';

  import { estServeur } from '@plateforme/environnement';
  import { Seo } from '@plateforme/seo';
  import { récupèreArticle } from '@passerelles/blog/articles';
  import { cheminDePage } from '@seo/cheminDePage';
  import { référence, texte, texteSansHtml } from '@seo/donneesStructurees';
  import BoutonsPartagePage from '@ui/BoutonsPartagePage.svelte';
  import type { PropriétésFilAriane } from '@ui/filAriane';
  import Heros from '@ui/Heros.svelte';
  import RetourUtilisateurSurContenu from '@ui/RetourUtilisateurSurContenu.svelte';

  import { Article, type DonnéesArticle } from './article.type';
  import EncartParcoursSecurisationArticle from './EncartParcoursSecurisationArticle.svelte';

  type Props = {
    articlePréchargé?: DonnéesArticle;
    slug?: string;
  };

  const { articlePréchargé, slug }: Props = $props();

  let article = $derived(articlePréchargé ? new Article(articlePréchargé) : undefined);

  const propriétésFilAriane: PropriétésFilAriane = $derived({
    parents: slug ? [{ nom: 'Conseils cyber', lien: '/conseils-cyber' }] : [],
    feuille: article?.titre ?? '',
  });

  onMount(async () => {
    if (slug && !articlePréchargé) {
      article = await récupèreArticle(slug);
    }
  });

  const tableDesMatières = $derived(article?.tableDesMatières.filter((e) => e.profondeur === 2) ?? []);
  const cheminCanonique = cheminDePage();
</script>

<Seo
  {cheminCanonique}
  titre={article?.titre}
  description={article?.description}
  donnéesStructurées={({ url }) => {
    if (!article) return;
    return {
      type: 'ItemPage',
      ...(slug ? { collection: '/conseils-cyber' as const } : {}),
      filAriane: propriétésFilAriane,
      entitéPrincipale: {
        '@type': slug ? 'BlogPosting' : 'Article',
        name: texte(article.titre),
        headline: texte(article.titre),
        description: texteSansHtml(article.description),
        inLanguage: 'fr',
        publisher: référence(url, 'organization', '/'),
        datePublished: article.dateDePublication?.toJSON() ?? undefined,
        dateModified: article.dateDeMiseÀJour?.toJSON() ?? undefined,
      },
    };
  }}
/>

{#if article}
  <Heros
    description={article.description}
    format="banniere"
    {propriétésFilAriane}
    theme="clair"
    titre={article.titre}
  />

  {#if slug}
    <div class="dsfr-container contenu">
      <p class="date-article texte-mention-xs">{article.publicationOuMiseÀJourFormattée()}</p>

      <article>
        <!-- eslint-disable-next-line svelte/no-at-html-tags-->
        {@html article.contenu}
      </article>
      <EncartParcoursSecurisationArticle />
    </div>
    <div class="dsfr-container partage">
      <div class="contenu-partage">
        <div class="retour">
          <RetourUtilisateurSurContenu identifiantCible={slug} typeDeRetour="article">
            <p class="texte-article-lg">Cet article vous a-t-il aidé&#8239;?</p>
          </RetourUtilisateurSurContenu>
        </div>
        <BoutonsPartagePage cheminPartagé={`/conseils-cyber/${slug}`} sujetMail={article.titre} />
      </div>
    </div>
  {:else}
    <div class="article-avec-sommaire">
      {#if estServeur}
        <article class="contenu fr-container fr-py-6w">
          <div class="contenu">
            <!-- eslint-disable-next-line svelte/no-at-html-tags-->
            {@html article.contenu}
          </div>
        </article>
      {:else}
        <PageCrisp tableDesMatieres={tableDesMatières} contenu={article.contenu} />
      {/if}
    </div>
  {/if}
{/if}

<style lang="scss">
  @use '../../assets/styles/responsive' as *;
  @use '../../assets/styles/grille.scss' as *;
  .contenu {
    padding-block: 3rem;

    .date-article {
      margin-inline: auto;

      @include a-partir-de(xl) {
        max-width: taille-pour-colonnes(8);
      }
    }

    article {
      margin-inline: auto;

      @include a-partir-de(xl) {
        max-width: taille-pour-colonnes(8);
      }

      :global(img),
      :global(video) {
        width: 100%;
      }

      :global(video) {
        border-radius: 10px;
      }

      :global(.conteneur-video .legende) {
        font-style: italic;
        text-align: center;
        margin: 0;
        padding: 0;
      }

      :global(a) {
        display: inline;
        color: currentColor;
        text-decoration: underline;
        text-underline-offset: 4px;
        text-decoration-thickness: 1px;
        color: var(--text-action-high-blue-france);

        &:hover {
          text-decoration-thickness: 2px;
        }
      }

      :global(ul li) {
        padding-bottom: 8px;
      }
    }
  }

  .partage {
    background-color: var(--background-alt-blue-france);
    padding: 2rem 0;

    .contenu-partage {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;

      @include a-partir-de(md) {
        flex-direction: row;
      }

      .retour {
        flex: 1;

        .texte-article-lg {
          font-weight: bold;
          margin-bottom: 1rem;
        }
      }
    }
  }

  .article-avec-sommaire :global(.contenu a:not(.telechargement)) {
    display: inline;
  }
</style>
