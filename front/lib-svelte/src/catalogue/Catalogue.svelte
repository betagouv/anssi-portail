<script lang="ts">
  import { onMount, untrack } from 'svelte';

  import { Seo } from '@plateforme/seo';
  import { profilStore } from '@identification/profil.store';
  import ControleSegmente from '@navigation/ControleSegmente.svelte';
  import { creeLeFragmentDeNavigation, type FragmentDeNavigation } from '@navigation/fragmentDeNavigation.svelte';
  import { entréeDePage, texte } from '@seo/donneesStructurees';
  import Bouton from '@ui/Bouton.svelte';
  import ChampRecherche from '@ui/ChampRecherche.svelte';
  import type { PropriétésFilAriane } from '@ui/filAriane';
  import FiltresBureau from '@ui/FiltresBureau.svelte';
  import FiltresMobile from '@ui/FiltresMobile.svelte';
  import Heros from '@ui/Heros.svelte';
  import IllustrationPasDeResultatDeRecherche from '@ui/IllustrationPasDeResultatDeRecherche.svelte';
  import Lien from '@ui/Lien.svelte';

  import CarteItem from './CarteItem.svelte';
  import { BesoinCyber, DroitAcces, Source, Typologie } from './Catalogue.types';
  import EncartParcoursAllégé from './EncartParcoursAllege.svelte';
  import FiltreAccessibilite from './FiltreAccessibilite.svelte';
  import FiltreBesoin from './FiltreBesoin.svelte';
  import FiltreSource from './FiltreSource.svelte';
  import FiltreTypologie from './FiltreTypologie.svelte';
  import { CollectionGuide, Langue } from './Guide.types';
  import FiltreCollection from './guides/FiltreCollection.svelte';
  import FiltreLangue from './guides/FiltreLangue.svelte';
  import { guidePourCarteItem } from './guides/guide';
  import InciteASAbonner from './guides/InciteASAbonner.svelte';
  import type { PropsRessourcesCyber } from './lisPropsRessourcesCyber';
  import { catalogueStore } from './stores/catalogue.store';
  import { catalogueFiltre } from './stores/catalogueFiltre.store';
  import { chargeGuidesDansLeStore, guidesStore } from './stores/guides/guides.store';
  import { guidesFiltres } from './stores/guides/guidesFiltres.store';
  import { rechercheParCollection } from './stores/guides/rechercheParCollection.store';
  import { rechercheParLangue } from './stores/guides/rechercheParLangue.store';
  import { rechercheParBesoin } from './stores/rechercheParBesoin.store';
  import { rechercheParDroitAcces } from './stores/rechercheParDroitAcces.store';
  import { rechercheParSource } from './stores/rechercheParSource.store';
  import { rechercheParTypologie } from './stores/rechercheParTypologie.store';
  import { recherches } from './stores/recherches.store';
  import { rechercheTextuelle } from './stores/rechercheTextuelle.store';

  let { itemsCyber, guides, ordreParBesoin, collectionsGuides = [] }: PropsRessourcesCyber = $props();
  untrack(() => {
    catalogueStore.initialise(itemsCyber, ordreParBesoin);
    guidesStore.initialise(guides.map(guidePourCarteItem));
  });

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
  let fragmentDeNavigation = creeLeFragmentDeNavigation();

  // Gestion de la section
  let monté = $state(false);
  let idÉlémentSélectionné = $derived(
    monté && fragmentDeNavigation.section === 'ressourcesEtServices' ? 'ressources-et-services' : 'guides'
  );

  // Gestion des filtres
  const reinitialiseFiltres = () => recherches.reinitialise();
  const appliqueLesFiltres = (fragmentDeNavigation: FragmentDeNavigation) => {
    $rechercheParBesoin = fragmentDeNavigation.extraisValeur<BesoinCyber>('besoin') ?? BesoinCyber.TOUS;
    $rechercheParLangue = fragmentDeNavigation.extraisTableau<Langue>('langues');
    $rechercheParCollection = depuisIdsCollection(fragmentDeNavigation.extraisTableau<CollectionGuide>('collections'));
    $rechercheTextuelle = fragmentDeNavigation.extraisValeur('q', '') ?? '';
    $rechercheParDroitAcces = fragmentDeNavigation.extraisTableau<DroitAcces>('accessibilite');
    $rechercheParTypologie = fragmentDeNavigation.extraisTableau<Typologie>('types');
    $rechercheParSource = fragmentDeNavigation.extraisTableau<Source>('sources');
  };
  $effect(() => appliqueLesFiltres(fragmentDeNavigation));
  $effect(() => {
    fragmentDeNavigation.change('besoin', $rechercheParBesoin === BesoinCyber.TOUS ? null : $rechercheParBesoin);
    fragmentDeNavigation.change('langues', $rechercheParLangue);
    fragmentDeNavigation.change('collections', versIdsCollection($rechercheParCollection));
    fragmentDeNavigation.change('q', $rechercheTextuelle);
    fragmentDeNavigation.change('accessibilite', $rechercheParDroitAcces);
    fragmentDeNavigation.change('types', $rechercheParTypologie);
    fragmentDeNavigation.change('sources', $rechercheParSource);
    fragmentDeNavigation.actualise();
  });

  // Gestion du chargement
  let chargement = $state(false);

  const annonceNombreDeRésultats = $derived.by(() => {
    if (chargement) return '';
    const nombre = élémentsDuCatalogue.length;
    if (nombre === 0) return 'Aucun résultat trouvé';
    return nombre === 1 ? '1 résultat' : `${nombre} résultats`;
  });

  onMount(async () => {
    monté = true;
    try {
      chargement = true;
      await chargeGuidesDansLeStore();
    } finally {
      chargement = false;
    }
  });

  const élémentsDuCatalogue = $derived.by(() => {
    if (!monté) {
      return [...$guidesFiltres.resultats, ...$catalogueFiltre.resultats];
    }
    return idÉlémentSélectionné === 'guides' ? $guidesFiltres.resultats : $catalogueFiltre.resultats;
  });
  const propriétésFilAriane: PropriétésFilAriane = { feuille: 'Guides et ressources' };
</script>

<Seo
  donnéesStructurées={({ url }) => {
    return {
      type: 'CollectionPage',
      filAriane: propriétésFilAriane,
      liste: [
        ...guides.map((guide) => entréeDePage(url, guide.nom, '/guides/' + guide.id)),
        ...itemsCyber.map((item) =>
          item.contenuHtml !== undefined
            ? entréeDePage(url, item.nom, item.id)
            : { name: texte(item.nom), url: item.lienExterne }
        ),
      ],
    };
  }}
/>

<div class="catalogue">
  <Heros
    description="Trouvez les services et les ressources adaptés à vos besoins."
    format="banniere"
    {propriétésFilAriane}
    theme="clair"
    titre="Les services et ressources cyber"
  />

  {#if collectionsGuides.length}
    <dsfr-container>
      <nav class="collections-guides" aria-label="Collections de guides de l’ANSSI">
        <h2 class="fr-h5">Les collections de guides de l’ANSSI</h2>
        <ul>
          {#each collectionsGuides as collection (collection.chemin)}
            <li><Lien href={collection.chemin} libelle={collection.libellé} /></li>
          {/each}
        </ul>
      </nav>
    </dsfr-container>
  {/if}

  <div class="barre-filtre-besoin">
    <div class="contenu-section">
      <FiltreBesoin />
    </div>
  </div>

  {#snippet filtres(avecFiltreBesoin = false)}
    {#if avecFiltreBesoin}
      <FiltreBesoin vertical />
    {/if}
    {#if idÉlémentSélectionné === 'guides'}
      <FiltreLangue />
      <FiltreCollection />
    {:else}
      <FiltreAccessibilite />
      <FiltreTypologie />
      <FiltreSource />
    {/if}

    <Bouton libelle="Réinitialiser les filtres" surClic={reinitialiseFiltres} etire />
  {/snippet}

  <FiltresMobile filtreActif={$recherches.filtreActif}>
    {@render filtres(true)}
  </FiltresMobile>

  <dsfr-container class="barre-recherche-mobile">
    <ChampRecherche bind:recherche={$rechercheTextuelle} />
  </dsfr-container>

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

  <dsfr-container class="contenu-catalogue">
    <EncartParcoursAllégé />

    {#if !$profilStore && idÉlémentSélectionné === 'guides'}
      <div class="entete">
        <InciteASAbonner />
      </div>
    {/if}

    <p class="sr-only" role="status">{annonceNombreDeRésultats}</p>

    <div class="grille">
      <FiltresBureau filtreActif={$recherches.filtreActif}>
        {#snippet avantEntete()}
          <ChampRecherche bind:recherche={$rechercheTextuelle} />
        {/snippet}
        {@render filtres()}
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
          {#if chargement}
            <p class="fr-h3">Chargement...</p>
          {:else}
            <p class="fr-h3">Désolé, aucun résultat trouvé</p>
            <Bouton libelle="Réinitialiser les filtres" surClic={reinitialiseFiltres} />
          {/if}
        </div>
      {/if}
    </div>
  </dsfr-container>
</div>

<style lang="scss">
  @use '../../../assets/styles/responsive' as *;

  .catalogue {
    display: flex;
    flex-direction: column;
    position: relative;
  }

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

  .collections-guides {
    padding: 1.5rem 0;

    ul {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem 1.5rem;
      margin: 0;
      padding-left: 1.25rem;
    }
  }

  .barre-recherche-mobile {
    padding: 32px 0 0;
    box-sizing: border-box;
    @include a-partir-de(lg) {
      display: none;
    }
  }

  .grille {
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
</style>
