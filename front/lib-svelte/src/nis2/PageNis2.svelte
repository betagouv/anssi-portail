<script lang="ts">
  import { onMount } from 'svelte';

  import { estServeur } from '@plateforme/environnement';
  import { Seo } from '@plateforme/seo';
  import PopoverLienVersParcoursComplet from '@catalogue/guides/PopoverLienVersParcoursComplet.svelte';
  import { réécritFragmentDepuis } from '@navigation/fragmentDeNavigation.svelte';
  import NavigationTertiaire from '@navigation/NavigationTertiaire.svelte';
  import type { PropriétésFilAriane } from '@ui/filAriane';
  import HerosRiche from '@ui/HerosRiche.svelte';
  import Lien from '@ui/Lien.svelte';
  import MotEnExergue from '@ui/MotEnExergue.svelte';
  import Notice from '@ui/Notice.svelte';

  import DocumentationNis2 from './DocumentationNis2.svelte';
  import ExigencesNis2 from './ExigencesNis2.svelte';
  import Presentation from './Presentation.svelte';
  import Solutions from './Solutions.svelte';

  const { itemsCyber, exigences = undefined, guides = undefined } = $props();

  const liens = [
    { label: 'Présentation NIS 2', fragment: '#presentation' },
    { label: 'Exigences et comparaison', fragment: '#exigences' },
    { label: 'Solutions pour vous accompagner', fragment: '#solutions' },
    { label: 'Documentation et FAQ', fragment: '#documentation' },
  ];
  let lienActif = $state('#presentation');
  let aConsultéLesExigences = $state(false);
  const propriétésFilAriane: PropriétésFilAriane = { feuille: 'Directive NIS 2' };

  $effect(() => {
    if (lienActif === '#exigences') aConsultéLesExigences = true;
  });

  onMount(() => {
    const fragments = liens.map((lien) => lien.fragment);
    réécritFragmentDepuis(fragments, '&');
  });
</script>

<Seo
  donnéesStructurées={() => ({
    type: 'WebPage',
    filAriane: propriétésFilAriane,
    entitéPrincipale: {
      '@type': 'Legislation',
      name: 'Directive NIS 2',
      legislationIdentifier: '2022/2555',
      sameAs: 'https://eur-lex.europa.eu/eli/dir/2022/2555/oj',
      inLanguage: 'fr',
    },
  })}
/>

<HerosRiche
  description="Préparez-vous et renforcez dès à présent le niveau de cyber&shy;sécurité de votre organisation."
  {propriétésFilAriane}
  variante="bleu-clair"
>
  {#snippet titreHtml()}
    Directive <MotEnExergue motif="cercle">NIS 2</MotEnExergue>
  {/snippet}
  {#snippet illustration()}
    <img src="/assets/images/nis2-noir.svg" alt="" />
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
    <Lien
      apparence="bouton"
      etire
      href="/parcours-securisation-complet"
      icone="arrow-right-circle-line"
      iconeADroite
      libelle="Je commence à sécuriser"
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

{#if aConsultéLesExigences}
  <PopoverLienVersParcoursComplet />
{/if}

<NavigationTertiaire {liens} centré bind:lienActif />

<hr />

{#if estServeur || lienActif === '#presentation'}
  <Presentation />
{/if}
{#if estServeur || lienActif === '#exigences'}
  <ExigencesNis2 {exigences} />
{/if}
{#if estServeur || lienActif === '#solutions'}
  <Solutions {itemsCyber} {guides} />
{/if}
{#if estServeur || lienActif === '#documentation'}
  <DocumentationNis2 />
{/if}

<style lang="scss">
  hr {
    border: 0;
    height: 24px;
    margin: 0;
  }

  img {
    width: 100%;
  }
</style>
