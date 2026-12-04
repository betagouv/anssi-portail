<script lang="ts">
  import { DsfrContainer, PageCrisp } from '@lab-anssi/ui-kit';
  import { onMount } from 'svelte';

  import BoutonsPartagePage from '@test-maturite/BoutonsPartagePage.svelte';
  import type { PropriétésFilAriane } from '@ui/filAriane';
  import Heros from '@ui/Heros.svelte';
  import RetourUtilisateurSurContenu from '@ui/RetourUtilisateurSurContenu.svelte';

  import { Article } from './article.type';
  import EncartParcoursSecurisationArticle from './EncartParcoursSecurisationArticle.svelte';

  type Props = {
    article: Article;
    masqueTableDesMatières?: boolean;
    parentFilAriane?: NonNullable<PropriétésFilAriane['parents']>[number];
    slugArticle?: string;
  };

  const { article, slugArticle, masqueTableDesMatières = false, parentFilAriane }: Props = $props();

  let affichePageCrisp = $state(false);

  const propriétésFilAriane: PropriétésFilAriane = $derived({
    parents: parentFilAriane ? [parentFilAriane] : [],
    feuille: article.titre,
  });

  onMount(() => {
    affichePageCrisp = true;
  });
  const tableDesMatières = $derived(article.tableDesMatières.filter((e) => e.profondeur === 2));
</script>

<Heros description={article.description} format="banniere" {propriétésFilAriane} theme="clair" titre={article.titre} />

{#if masqueTableDesMatières}
  <div class="contenu">
    <DsfrContainer>
      <p class="date-article texte-mention-xs">{article.publicationOuMiseÀJourFormattée()}</p>

      <article>
        <!-- eslint-disable-next-line svelte/no-at-html-tags-->
        {@html article.contenu}
      </article>
      <EncartParcoursSecurisationArticle />
    </DsfrContainer>
  </div>
  {#if slugArticle}
    <div class="partage">
      <DsfrContainer>
        <div class="contenu-partage">
          <div class="retour">
            <RetourUtilisateurSurContenu identifiantCible={slugArticle} typeDeRetour="article">
              <p class="texte-article-lg">Cet article vous a-t-il aidé&#8239;?</p>
            </RetourUtilisateurSurContenu>
          </div>
          <BoutonsPartagePage cheminPartagé={`/conseils-cyber/${slugArticle}`} sujetMail={article.titre} />
        </div>
      </DsfrContainer>
    </div>
  {/if}
{:else}
  {#if affichePageCrisp}
    <PageCrisp tableDesMatieres={tableDesMatières} contenu={article.contenu} />
  {:else}
    <article class="contenu fr-container fr-py-6w">
      <div class="contenu">
        <!-- eslint-disable-next-line svelte/no-at-html-tags-->
        {@html article.contenu}
      </div>
    </article>
  {/if}
{/if}

<style lang="scss">
  @use '../../../assets/styles/responsive' as *;
  @use '../../../assets/styles/grille.scss' as *;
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
</style>
