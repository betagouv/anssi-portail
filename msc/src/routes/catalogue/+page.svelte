<script lang="ts">
  import { DsfrContainer } from '@lab-anssi/ui-kit';
  import { browser } from '$app/env';
  import { onMount, untrack } from 'svelte';

  import CarteItem from '$lib/catalogue/CarteItem.svelte';
  import { DroitAcces, Source, Typologie, type BesoinCyber } from '$lib/catalogue/Catalogue.types';
  import { CollectionGuide, Langue, type GuideDocumentaire } from '$lib/catalogue/Guide.types';
  import { guidePourCarteItem } from '$lib/catalogue/guides/guide';
  import InciteASAbonner from '$lib/catalogue/guides/InciteASAbonner.svelte';
  import { catalogueStore } from '$lib/catalogue/stores/catalogue.store';
  import { catalogueFiltre } from '$lib/catalogue/stores/catalogueFiltre.store';
  import { guidesStore } from '$lib/catalogue/stores/guides/guides.store';
  import { guidesFiltres } from '$lib/catalogue/stores/guides/guidesFiltres.store';
  import { rechercheParCollection } from '$lib/catalogue/stores/guides/rechercheParCollection.store';
  import { rechercheParLangue } from '$lib/catalogue/stores/guides/rechercheParLangue.store';
  import { rechercheParBesoin } from '$lib/catalogue/stores/rechercheParBesoin.store';
  import { rechercheParDroitAcces } from '$lib/catalogue/stores/rechercheParDroitAcces.store';
  import { rechercheParSource } from '$lib/catalogue/stores/rechercheParSource.store';
  import { rechercheParTypologie } from '$lib/catalogue/stores/rechercheParTypologie.store';
  import { recherches } from '$lib/catalogue/stores/recherches.store';
  import { rechercheTextuelle } from '$lib/catalogue/stores/rechercheTextuelle.store';
  import { initialiseFavorisDePage } from '$lib/favoris/favorisDePage.svelte';
  import { creeLeFragmentDeNavigation, type FragmentDeNavigation } from '$lib/navigation/fragmentDeNavigation.svelte';
  import { utiliseProfil } from '$lib/profils/profil.store';
  import Bouton from '$lib/ui/Bouton.svelte';
  import ChampRecherche from '$lib/ui/ChampRecherche.svelte';
  import type { PropriétésFilAriane } from '$lib/ui/filAriane';
  import FiltresBureau from '$lib/ui/FiltresBureau.svelte';
  import FiltresMobile from '$lib/ui/FiltresMobile.svelte';
  import Heros from '$lib/ui/Heros.svelte';
  import IllustrationPasDeResultatDeRecherche from '$lib/ui/IllustrationPasDeResultatDeRecherche.svelte';
  import ControleSegmente from '$lib/ui/navigation/ControleSegmente.svelte';

  import type { PageProps } from './$types';
  import EncartParcoursAllégé from './EncartParcoursAllege.svelte';
  import FiltreAccessibilite from './FiltreAccessibilite.svelte';
  import FiltreBesoin from './FiltreBesoin.svelte';
  import FiltreSource from './FiltreSource.svelte';
  import FiltreTypologie from './FiltreTypologie.svelte';
  import FiltreCollection from './guides/FiltreCollection.svelte';
  import FiltreLangue from './guides/FiltreLangue.svelte';

  const { data }: PageProps = $props();
  const profilStore = utiliseProfil();
  initialiseFavorisDePage(() => data.favoris);
  const initialiseCatalogue = (guides: GuideDocumentaire[]) => {
    catalogueStore.initialise(data.itemsCyber, data.repartition);
    guidesStore.initialise(guides.map(guidePourCarteItem));
  };
  if (browser) {
    $effect.pre(() => initialiseCatalogue(data.guides));
  } else {
    untrack(() => initialiseCatalogue(data.guides));
  }

  const idsCollectionsGuide: Record<CollectionGuide, string> = {
    [CollectionGuide.LES_ESSENTIELS]: 'essentiels',
    [CollectionGuide.LES_FONDAMENTAUX]: 'fondamentaux',
    [CollectionGuide.IA]: 'ia',
    [CollectionGuide.CRYPTOGRAPHIE]: 'cryptographie',
    [CollectionGuide.SYSTEMES_INDUSTRIELS]: 'systemes-industriels',
    [CollectionGuide.CRISE_CYBER]: 'crise-cyber',
    [CollectionGuide.GESTION_DES_RISQUES_CYBER]: 'gestion-risques-cyber',
    [CollectionGuide.SUPERVISION_DE_SECURITE]: 'supervision-securite',
    [CollectionGuide.REMEDIATION]: 'remediation',
    [CollectionGuide.AUTRE]: 'autre',
  };
  const nomsCollectionsGuide = Object.fromEntries(
    Object.entries(idsCollectionsGuide).map(([cle, valeur]) => [valeur, cle as CollectionGuide])
  );
  const versIdsCollection = (collections: CollectionGuide[]): string[] =>
    collections.map((c) => idsCollectionsGuide[c]);

  const depuisIdsCollection = (idsCollection: string[]): CollectionGuide[] =>
    idsCollection.map((i) => nomsCollectionsGuide[i]);

  // Gestion du fragment
  const fragmentDeNavigation = creeLeFragmentDeNavigation();
  let monté = $state(false);
  onMount(() => {
    monté = true;
  });

  // Gestion de la section
  let idÉlémentSélectionné = $derived(
    monté && fragmentDeNavigation.section === 'ressourcesEtServices' ? 'ressources-et-services' : 'guides'
  );

  // Gestion des filtres
  const reinitialiseFiltres = () => recherches.reinitialise();
  const appliqueLesFiltres = (fragmentDeNavigation: FragmentDeNavigation) => {
    $rechercheParBesoin = fragmentDeNavigation.extraisValeur<BesoinCyber>('besoin', null);
    $rechercheParLangue = fragmentDeNavigation.extraisTableau<Langue>('langues');
    $rechercheParCollection = depuisIdsCollection(fragmentDeNavigation.extraisTableau<CollectionGuide>('collections'));
    $rechercheTextuelle = fragmentDeNavigation.extraisValeur('q', '') ?? '';
    $rechercheParDroitAcces = fragmentDeNavigation.extraisTableau<DroitAcces>('accessibilite');
    $rechercheParTypologie = fragmentDeNavigation.extraisTableau<Typologie>('types');
    $rechercheParSource = fragmentDeNavigation.extraisTableau<Source>('sources');
  };
  $effect(() => appliqueLesFiltres(fragmentDeNavigation));
  $effect(() => {
    fragmentDeNavigation.change('besoin', $rechercheParBesoin);
    fragmentDeNavigation.change('langues', $rechercheParLangue);
    fragmentDeNavigation.change('collections', versIdsCollection($rechercheParCollection));
    fragmentDeNavigation.change('q', $rechercheTextuelle);
    fragmentDeNavigation.change('accessibilite', $rechercheParDroitAcces);
    fragmentDeNavigation.change('types', $rechercheParTypologie);
    fragmentDeNavigation.change('sources', $rechercheParSource);
    fragmentDeNavigation.actualise();
  });

  const élémentsDuCatalogue = $derived(
    idÉlémentSélectionné === 'guides' ? $guidesFiltres.resultats : $catalogueFiltre.resultats
  );
  const propriétésFilAriane: PropriétésFilAriane = { feuille: 'Guides et ressources' };
</script>

<div id="catalogue">
  {#key data.guides}
    <Heros
      description="Trouvez les services et les ressources adaptés à vos besoins."
      format="banniere"
      {propriétésFilAriane}
      theme="clair"
      titre="Les services et ressources cyber"
    />

    <div class="barre-filtre-besoin">
      <div class="contenu-section">
        <FiltreBesoin />
      </div>
    </div>

    <FiltresMobile filtreActif={$recherches.filtreActif}>
      <FiltreBesoin />
      {#if idÉlémentSélectionné === 'guides'}
        <FiltreLangue />
        <FiltreCollection />
      {:else}
        <FiltreAccessibilite />
        <FiltreTypologie />
        <FiltreSource />
      {/if}

      <Bouton libelle="Réinitialiser les filtres" surClic={reinitialiseFiltres} etire />
    </FiltresMobile>

    <div class="barre-recherche-mobile">
      <DsfrContainer>
        <ChampRecherche bind:recherche={$rechercheTextuelle} />
      </DsfrContainer>
    </div>

    <div class="conteneur-controle-segmente">
      <ControleSegmente
        elements={[
          { id: 'guides', titre: 'Guides de l’ANSSI', icone: 'book-2-line', ancre: 'guides' },
          {
            id: 'ressources-et-services',
            titre: 'Services et outils',
            icone: 'list-check',
            ancre: 'ressourcesEtServices',
          },
        ]}
        bind:idÉlémentSélectionné
        {fragmentDeNavigation}
      ></ControleSegmente>
    </div>

    <div class="contenu-catalogue">
      <DsfrContainer>
        {#if data.afficheEncartParcours}
          <EncartParcoursAllégé />
        {/if}

        {#if !$profilStore && idÉlémentSélectionné === 'guides'}
          <div class="entete">
            <InciteASAbonner />
          </div>
        {/if}

        <div class="grille">
          <FiltresBureau filtreActif={$recherches.filtreActif}>
            {#snippet avantEntete()}
              <ChampRecherche bind:recherche={$rechercheTextuelle} />
            {/snippet}
            {#if idÉlémentSélectionné === 'guides'}
              <FiltreLangue />
              <FiltreCollection />
            {:else}
              <FiltreAccessibilite />
              <FiltreTypologie />
              <FiltreSource />
            {/if}
            <Bouton libelle="Réinitialiser les filtres" surClic={reinitialiseFiltres} etire />
          </FiltresBureau>

          {#if élémentsDuCatalogue.length > 0}
            <div class="cartes-catalogue">
              {#each élémentsDuCatalogue as élément (élément.id)}
                <CarteItem item={élément} avecBoutonFavori baliseTitre="h2" />
              {/each}
            </div>
          {:else}
            <div class="aucun-resultat">
              <div class="illustration">
                <IllustrationPasDeResultatDeRecherche />
              </div>
              <p class="fr-h3">Désolé, aucun résultat trouvé</p>
              <Bouton libelle="Réinitialiser les filtres" surClic={reinitialiseFiltres} />
            </div>
          {/if}
        </div>
      </DsfrContainer>
    </div>
  {/key}
</div>

<style lang="scss">
  @use 'responsive' as *;

  .barre-filtre-besoin {
    display: none;
    position: relative;
    margin-left: 24px;
    margin-right: 24px;

    @include a-partir-de(lg) {
      display: block;
    }

    @include a-partir-de(xl) {
      margin-left: var(--gouttiere);
      margin-right: var(--gouttiere);
    }
  }

  .contenu-catalogue {
    padding: 32px 0 80px;
  }

  .barre-recherche-mobile {
    padding: 32px 0 0;
    box-sizing: border-box;
    @include a-partir-de(lg) {
      display: none;
    }
  }

  .grille {
    :global(.sommaire-deplie) {
      display: none;
      @include a-partir-de(lg) {
        display: flex;
        flex-direction: column;
      }
    }

    :global(.entete-filtres) {
      display: flex;
      gap: 8px;
      align-items: center;
      margin-bottom: 16px;
      font-size: 0.875rem;
      line-height: 1.25rem;
    }

    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(282px, 1fr));
    width: 100%;
    box-sizing: border-box;
    column-gap: 24px;
    align-content: flex-start;

    .cartes-catalogue {
      display: grid;
      grid-template-columns: subgrid;
      grid-column: 1 / -1;
      align-content: start;
      row-gap: 24px;

      @include a-partir-de(lg) {
        grid-column-start: 2;
      }
    }

    .aucun-resultat {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
      grid-column: 1 / -1;
      text-align: center;

      @include a-partir-de(lg) {
        padding-top: 40px;
        grid-column-start: 2;
      }
    }
  }

  .contenu-section {
    flex-direction: column;
  }

  .entete {
    padding-bottom: 0.5rem;
  }

  .conteneur-controle-segmente {
    padding-block: 1rem;
    background: var(--background-default-grey);
    position: sticky;
    top: 0;
    z-index: calc(var(--ground) + 751);

    display: grid;
    place-items: center;
  }
  .illustration {
    width: 175px;
    height: 317px;
  }

  #catalogue {
    display: flex;
    flex-direction: column;
    position: relative;
  }
</style>
