<script lang="ts">
  import type { Guide } from '$msc/catalogue/Guide.types';
  import { decodeEntitesHtml } from '$msc/catalogue/guides/guide';
  import Lien from '$msc/ui/Lien.svelte';

  interface Props {
    guide: Guide;
    autoriseMultiple?: boolean;
  }

  let { guide, autoriseMultiple = false }: Props = $props();
</script>

{#if guide.documents.length === 1}
  <div class="zone-action">
    <Lien
      href={guide.documents[0].url}
      blank
      libelle="Télécharger le guide"
      apparence="bouton"
      taille="lg"
      source="Page guide"
      cible={guide.nom}
      classe="lien-externe-produit "
    ></Lien>
  </div>
{:else if guide.documents.length > 1 && autoriseMultiple}
  <div class="documents">
    {#each guide.documents as document (document.url)}
      <Lien
        href={document.url}
        blank
        libelle={decodeEntitesHtml(document.libelle)}
        apparence="bouton"
        taille="lg"
        source="Page guide"
        cible={guide.nom}
        classe="lien-externe-produit"
      ></Lien>
    {/each}
  </div>
{/if}

<style lang="scss">
  @use '../../../../../front/assets/styles/responsive.scss' as *;

  .documents {
    display: flex;
    flex-direction: column;
    align-items: start;
    gap: 24px;
  }

  .zone-action {
    padding-top: 24px;
    padding-bottom: 40px;
  }
</style>
