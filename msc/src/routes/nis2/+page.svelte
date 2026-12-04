<script lang="ts">
  import type { ItemCyber } from '$lib/catalogue/Catalogue.types';
  import PopoverLienVersParcoursComplet from '$lib/catalogue/guides/PopoverLienVersParcoursComplet.svelte';
  import { itemsCyber } from '$lib/fiches/registre';
  import type { PropriétésFilAriane } from '$lib/ui/filAriane';
  import HerosRiche from '$lib/ui/HerosRiche.svelte';
  import Lien from '$lib/ui/Lien.svelte';
  import MotEnExergue from '$lib/ui/MotEnExergue.svelte';
  import OngletsDePage from '$lib/ui/navigation/OngletsDePage.svelte';
  import Notice from '$lib/ui/Notice.svelte';

  import type { PageProps } from './$types';
  import DocumentationNis2 from './DocumentationNis2.svelte';
  import ExigencesNis2 from './ExigencesNis2.svelte';
  import Presentation from './Presentation.svelte';
  import Solutions from './Solutions.svelte';

  let { data }: PageProps = $props();
  const onglets = [
    { label: 'Présentation NIS 2', id: 'presentation' },
    { label: 'Exigences et comparaison', id: 'exigences' },
    { label: 'Solutions pour vous accompagner', id: 'solutions' },
    { label: 'Documentation et FAQ', id: 'documentation' },
  ];
  let lienActif = $state('#presentation');
  let aConsultéLesExigences = $state(false);
  const propriétésFilAriane: PropriétésFilAriane = { feuille: 'Directive NIS 2' };

  $effect(() => {
    if (lienActif === '#exigences') aConsultéLesExigences = true;
  });
</script>

<div id="page-directive-nis2">
  <HerosRiche
    description="Préparez-vous et renforcez dès à présent le niveau de cybersécurité de votre organisation."
    {propriétésFilAriane}
    variante="bleu-clair"
  >
    {#snippet titreHtml()}
      Directive <MotEnExergue motif="cercle">NIS 2</MotEnExergue>
    {/snippet}
    {#snippet illustration()}
      <img src="/assets/images/nis2-noir.svg" alt="NIS2" />
    {/snippet}
    {#snippet actions()}
      <Lien
        apparence="bouton"
        blank
        etire
        href="https://club.ssi.gouv.fr/#/nis2/introduction"
        icone="external-link-line"
        iconeADroite
        libelle="Pré-enregistrer mon entité"
        type="primaire"
      />
    {/snippet}
  </HerosRiche>

  <Notice
    description="Restez informé des dernières actualités de la directive NIS 2 et autres actualités."
    estRejetable
    titre="Newsletter MesServicesCyber&nbsp;:"
    lien={{
      libelle: 'S’abonner',
      titre: 'S’abonner à la newsletter',
      url: '/abonnement-infolettre?adresseRetour=/nis2',
    }}
  />

  <OngletsDePage {onglets} bind:lienActif espacé>
    {#snippet children(fragment)}
      {#if fragment === '#presentation'}
        <Presentation />
      {:else if fragment === '#exigences'}
        <ExigencesNis2 exigences={data.exigences} />
      {:else if fragment === '#solutions'}
        <Solutions actif={lienActif === fragment} itemsCyber={itemsCyber as ItemCyber[]} guides={data.guides} />
      {:else}
        <DocumentationNis2 />
      {/if}
    {/snippet}
  </OngletsDePage>

  {#if aConsultéLesExigences}
    <PopoverLienVersParcoursComplet />
  {/if}
</div>

<style lang="scss">
  img {
    width: 100%;
  }
</style>
