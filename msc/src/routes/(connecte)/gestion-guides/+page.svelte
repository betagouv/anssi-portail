<script lang="ts">
  import { replaceState } from '$app/navigation';
  import { resolve } from '$app/paths';
  import { page } from '$app/state';

  import type { PageProps } from './$types';
  import AjoutDocument from './AjoutDocument.svelte';
  import ListeDesDocuments, { type Document } from './ListeDesDocuments.svelte';
  import SelectionIdentifiantGuide from './SelectionIdentifiantGuide.svelte';

  let { data }: PageProps = $props();
  let identifiantGuide = $derived(data.identifiantGuide ?? '');
  let nouveauxDocuments = $state<Document[]>([]);

  const sélectionneGuide = (id: string) => {
    identifiantGuide = id;
    nouveauxDocuments = [];
    const url = new URL(page.url.href);
    if (id) url.searchParams.set('idGuide', id);
    else url.searchParams.delete('idGuide');
    replaceState(resolve(`/(connecte)/gestion-guides?${url.searchParams.toString()}${url.hash}`), page.state);
  };

  const surAjout = async (libelle: string, nomFichier: string) => {
    nouveauxDocuments.push({ libelle, nomFichier });
  };
</script>

<div id="gestion-guides">
  <dsfr-container>
    <h1 class="titre-masque">Gestion des guides</h1>
    {#if data.autorisé}
      <div class="guide">
        <h2>Rechercher un guide</h2>
        <SelectionIdentifiantGuide
          valeur={identifiantGuide}
          identifiants={data.identifiants}
          surSélection={sélectionneGuide}
        />
      </div>
      {#key data}
        <ListeDesDocuments
          {identifiantGuide}
          identifiantInitial={data.identifiantGuide}
          documentsInitiaux={data.documents}
          bind:nouveauxDocuments
        />
      {/key}
      <AjoutDocument {identifiantGuide} {surAjout} />
    {:else}
      <p>Vous n'avez pas les droits nécessaires à cette opération</p>
    {/if}
  </dsfr-container>
</div>

<style lang="scss">
  @use '../../../styles/grille' as *;

  .guide {
    display: flex;
    flex-direction: column;
    gap: 32px;
    padding: 72px 0 16px;
    max-width: taille-pour-colonnes(8);
    margin: auto;
  }

  h2 {
    margin: 0;
  }

  .titre-masque {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
</style>
