<script lang="ts">
  import { onMount, untrack } from 'svelte';

  import { aseptiseHtml } from '@plateforme/aseptisationDuHtml';
  import { Seo } from '@plateforme/seo';
  import { enPropriétéWebC } from '@plateforme/webComponent';
  import BoutonFavori from '@favoris/BoutonFavori.svelte';
  import { profilStore } from '@identification/profil.store';
  import { cheminDePage } from '@seo/cheminDePage';
  import { référence, texte, texteSansHtml, urlAbsolue } from '@seo/donneesStructurees';
  import Bouton from '@ui/Bouton.svelte';
  import type { PropriétésFilAriane } from '@ui/filAriane';
  import Heros from '@ui/Heros.svelte';
  import IllustrationDragonPasDeResultat from '@ui/IllustrationDragonPasDeResultat.svelte';
  import Lien from '@ui/Lien.svelte';
  import LienHautDePage from '@ui/LienHautDePage.svelte';
  import { copieDansLePressePapier } from '@ui/presse-papier';
  import Separateur from '@ui/Separateur.svelte';

  import { CollectionGuide, type CollectionGuideLien, type Guide } from '../Guide.types';
  import { chargeGuidesDansLeStore, guidesStore } from '../stores/guides/guides.store';
  import BadgesDeCollections from './BadgesDeCollections.svelte';
  import BoutonsDocumentsGuide from './BoutonsDocumentsGuide.svelte';
  import { decodeEntitesHtml, guidePourCarteItem } from './guide';
  import InciteASAbonner from './InciteASAbonner.svelte';
  import ListeGuideMemeCollection from './ListeGuideMemeCollection.svelte';
  import PopoverLienVersParcoursAllégé from './PopoverLienVersParcoursAllege.svelte';
  import PopoverLienVersParcoursComplet from './PopoverLienVersParcoursComplet.svelte';

  type Props = {
    guideInitial?: Guide;
    cheminTraduction?: string;
    guidesDeMemesCollections?: Guide[];
    collectionsGuides?: CollectionGuideLien[];
  };

  const { guideInitial, cheminTraduction, guidesDeMemesCollections, collectionsGuides = [] }: Props = $props();
  let itemMenuActif = $state('#presentation');

  let guide = $state<Guide | undefined>(
    untrack(() => {
      if (guideInitial) return guidePourCarteItem(guideInitial);
    })
  );
  let chargementEnCours = $state(false);

  async function copierLeLienCourt() {
    if (guide?.lienCourt) {
      const copié = await copieDansLePressePapier(guide.lienCourt);
      alert(copié ? 'Lien copié dans le presse-papier' : 'Échec de la copie dans le presse-papier.');
    }
  }

  onMount(async () => {
    try {
      chargementEnCours = true;
      const idGuideACharger = new URL(window.location.href).pathname;
      await chargeGuidesDansLeStore();
      guide = $guidesStore.find((g) => g.id === idGuideACharger);
    } finally {
      chargementEnCours = false;
    }
  });

  onMount(() => {
    itemMenuActif = window.location.hash || '#presentation';
    const surChangementDeHash = () => {
      itemMenuActif = window.location.hash;
    };
    window.addEventListener('hashchange', surChangementDeHash);
    return () => window.removeEventListener('hashchange', surChangementDeHash);
  });

  const aDesCollections = $derived(guide && guide.collections.filter((c) => c !== CollectionGuide.AUTRE).length > 0);
  const descriptionAspetisee = $derived(aseptiseHtml(guide?.description ?? ''));
  const propriétésFilAriane: PropriétésFilAriane = $derived({
    feuille: guide?.nom ?? '',
    parents: [{ nom: 'Guides et ressources', lien: '/catalogue#guides' }],
  });

  let itemsMenu = $derived([
    { id: 'presentation', label: 'Présentation', href: '#presentation', isCollapsible: 'false', type: 'link' },
    ...(aDesCollections
      ? [
          {
            id: 'collection',
            label: 'Dans la même collection',
            href: '#collection',
            isCollapsible: 'false',
            type: 'link',
          },
        ]
      : []),
  ]);

  const langueRfc5646 = $derived.by(() => {
    if (!guide) return 'fr';
    switch (guide.langue) {
      case 'FR':
        return 'fr';
      case 'EN':
        return 'en';
    }
  });

  const guidesAyantUnPopoverParcoursAllégé = new Set([
    '/guides/guide-dhygiene-informatique',
    '/guides/recommandations-relatives-lauthentification-multifacteur-et-aux-mots-de-passe',
    '/guides/bonnes-pratiques-lusage-des-professionnels-en-deplacement',
    '/guides/anticiper-et-gerer-sa-communication-de-crise-cyber',
    '/guides/essentiels-wifi',
    '/guides/hygiene-numerique-des-telephones-mobiles',
  ]);
  const guidesAyantUnPopoverParcoursComplet = new Set([
    '/guides/la-methode-ebios-risk-manager-le-guide',
    '/guides/fiches-pratiques-recyf',
    '/guides/recommandations-de-securite-pour-un-systeme-dia-generative',
    '/guides/recommandations-relatives-ladministration-securisee-des-si',
    '/guides/mecanismes-cryptographiques',
    '/guides/recommandations-pour-ladministration-securisee-des-si-reposant-sur-ad',
    '/guides/recommandations-de-securite-relatives-un-systeme-gnulinux',
    '/guides/recommandations-pour-les-architectures-des-si-sensibles-ou-dr',
    '/guides/cartographie-du-systeme-dinformation',
    '/guides/securisation-des-systemes-de-controle-dacces-physique-et-videoprotection',
  ]);
  const cheminCanonique = cheminDePage();
  const variantesLinguistiques = $derived.by(() => {
    if (!guideInitial || !cheminCanonique || !cheminTraduction) return;
    return {
      fr: guideInitial.langue === 'FR' ? cheminCanonique : cheminTraduction,
      en: guideInitial.langue === 'EN' ? cheminCanonique : cheminTraduction,
    };
  });
</script>

<Seo
  {cheminCanonique}
  {variantesLinguistiques}
  titre={guideInitial ? (guideInitial.langue === 'EN' ? `${guideInitial.nom} (EN)` : guideInitial.nom) : undefined}
  description={guideInitial ? texteSansHtml(guideInitial.description) : undefined}
  donnéesStructurées={({ url }) => {
    const guide = guideInitial;
    if (!guide) return;
    const documents = guide.documents.flatMap((document) => {
      const lienDocument = urlAbsolue(document.url, url);
      return lienDocument
        ? [{ '@type': 'DigitalDocument' as const, name: texte(document.libelle), url: lienDocument }]
        : [];
    });
    const traduction = cheminTraduction ? référence(url, 'mainentity', cheminTraduction) : undefined;
    return {
      type: 'ItemPage',
      collection: '/catalogue',
      filAriane: propriétésFilAriane,
      entitéPrincipale: {
        '@type': 'DigitalDocument',
        name: texte(guide.nom),
        description: texteSansHtml(guide.description),
        inLanguage: guide.langue.toLowerCase(),
        dateModified: guide.dateMiseAJour,
        publisher: référence(url, 'organization', '/'),
        image: urlAbsolue(guide.image?.grande, url),
        workTranslation: guide.langue === 'FR' ? traduction : undefined,
        translationOfWork: guide.langue === 'EN' ? traduction : undefined,
        ...(documents.length ? { hasPart: documents } : {}),
      },
    };
  }}
/>

{#if guide}
  <Heros
    titre={decodeEntitesHtml(guide.nom)}
    description=""
    format="details"
    propriétésFilAriane={!!$profilStore ? undefined : propriétésFilAriane}
    theme="clair"
    illustrationSource={guide.illustration.grande}
    cacheActions={guide.documents.length !== 1}
  >
    {#snippet tags()}
      {#if guide}
        <div class="badges-collections">
          <BadgesDeCollections {guide} />
        </div>
      {/if}
    {/snippet}
    {#snippet actions()}
      {#if guide}
        <BoutonsDocumentsGuide {guide} />
      {/if}
    {/snippet}
  </Heros>

  {#if guidesAyantUnPopoverParcoursAllégé.has(guide.id)}
    <PopoverLienVersParcoursAllégé />
  {:else if guidesAyantUnPopoverParcoursComplet.has(guide.id)}
    <PopoverLienVersParcoursComplet />
  {/if}

  <div class="sommaire sommaire-replie">
    <dsfr-side-menu
      active-item={itemMenuActif}
      items={enPropriétéWebC(itemsMenu)}
      button-label={itemsMenu.find((item) => `#${item.id}` === itemMenuActif)?.label ?? ''}
      button-id="sommaire-mobile"
    ></dsfr-side-menu>
  </div>

  <dsfr-container class="article" lang={langueRfc5646}>
    <div class="contenu-section">
      <div class="sommaire sommaire-deplie">
        <dsfr-side-menu
          active-item={itemMenuActif}
          items={enPropriétéWebC(itemsMenu)}
          button-label={itemsMenu.find((item) => `#${item.id}` === itemMenuActif)?.label ?? ''}
          button-id="sommaire"
        ></dsfr-side-menu>
        <div class="tags">
          <div class="contenu-tags">
            <span>TAGS</span>
            <div class="labels">
              <dsfr-tag label="ANSSI"></dsfr-tag>
            </div>
          </div>
        </div>
      </div>
      <div class="contenu-article">
        <div class="entete">
          {#if !$profilStore}
            <div class="bandeau-infolettre">
              <InciteASAbonner />
              <Separateur />
            </div>
          {/if}
          <div class="zone-action">
            <div class="actions">
              {#if guide.lienCourt}
                <Bouton libelle="Copier le lien" icone="links-line" type="tertiaire" surClic={copierLeLienCourt} />
              {/if}
              <BoutonFavori idItem={guide.id} avecBordure />
            </div>
            <p class="dates texte-mention-xs">
              Publié le {guide.dateMiseAJourFormatee}
            </p>
          </div>
        </div>
        <section class="presentation" id="presentation">
          <h2>Présentation</h2>
          <!-- On affiche des données provenant d'une source interne -->
          <!-- eslint-disable-next-line svelte/no-at-html-tags -->
          {@html descriptionAspetisee}

          <div class="grille-cartes">
            <img src={guide.illustration.grande} width="354" height="250" alt="" />
          </div>

          <BoutonsDocumentsGuide {guide} autoriseMultiple />
        </section>

        {#if collectionsGuides.length}
          <nav aria-label="Collections de ce guide">
            <h2 class="fr-h5">Consulter les guides de la collection</h2>
            <ul>
              {#each collectionsGuides as collection (collection.chemin)}
                <li><Lien href={collection.chemin} libelle={collection.libellé} /></li>
              {/each}
            </ul>
          </nav>
        {/if}

        {#if aDesCollections}
          <section class="collections" id="collection">
            <h2>Dans la même collection</h2>
            <ListeGuideMemeCollection {guide} guidesInitiaux={guidesDeMemesCollections} />
          </section>
        {/if}

        <div class="haut-de-page">
          <LienHautDePage />
        </div>
      </div>
    </div>
  </dsfr-container>
{:else if !chargementEnCours}
  <dsfr-container>
    <div class="non-trouve">
      <h1>Guide introuvable</h1>
      <p>Le guide demandé n’a pas pu être trouvé.</p>
      <IllustrationDragonPasDeResultat />
    </div>
  </dsfr-container>
{/if}

<style lang="scss">
  @use '../../../../assets/styles/responsive.scss' as *;

  .badges-collections {
    margin-top: 1.5rem;
  }

  .article {
    padding: 24px 0 0;

    @include a-partir-de(md) {
      padding-top: 32px;
    }

    .contenu-section {
      display: flex;
      flex-direction: column;

      @include a-partir-de(md) {
        flex-direction: row;
        gap: 32px;
      }

      .contenu-article {
        .entete {
          display: flex;
          flex-direction: column;

          .bandeau-infolettre {
            margin-bottom: 24px;
          }

          .zone-action {
            display: flex;
            flex-direction: column;
            gap: 24px;

            @include a-partir-de(md) {
              flex-direction: row-reverse;
              justify-content: space-between;
            }
            p {
              align-self: flex-start;
              @include a-partir-de(md) {
                align-self: center;
              }
              margin: 0;
            }

            .actions {
              display: flex;
              justify-content: flex-end;
              gap: 8px;
            }
          }
        }

        .dates {
          margin-block: 0 32px;
        }

        .presentation {
          :global(a:not(.fr-btn)) {
            display: inline;
            text-decoration: underline;
            -webkit-text-decoration: underline;

            &:hover {
              text-decoration-thickness: 2px;
            }

            &:after {
              display: none;
            }
          }
        }
      }
    }
  }

  .sommaire-replie {
    z-index: calc(var(--ground) + 751);
    padding: 0;
    border: none;

    @include a-partir-de(md) {
      display: none;
    }
  }

  .sommaire-deplie {
    display: none;
    width: 300px;
    flex: 0 0 auto;
    align-self: flex-start;
    padding-top: 8px;

    @include a-partir-de(md) {
      display: flex;
      flex-direction: column;
      position: sticky;
      top: 0;
    }

    .tags {
      box-shadow: inset -1px 0 0 0 var(--border-default-grey);
      margin-right: 2rem;
    }

    .contenu-tags {
      display: flex;
      flex-direction: column;
      margin-top: 2rem;
    }

    span {
      margin-bottom: 16px;
      font-size: 0.85rem;
      line-height: 1.5rem;
    }
  }

  .presentation {
    padding: 0 0 8px;

    @include a-partir-de(xxl) {
      padding-top: 0;
      h2 {
        margin-top: 0;
      }
    }

    .grille-cartes {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(273px, 1fr));
      gap: 24px;

      img {
        width: 100%;
        height: auto;
        margin-top: 32px;
        margin-bottom: 8px;
      }
    }
  }

  h2 {
    margin: 32px 0;
    padding: 0;
    font-size: 1.5rem;
    line-height: 1.875rem;

    @include a-partir-de(md) {
      font-size: 2rem;
      line-height: 2.5rem;
    }
  }

  .haut-de-page {
    margin: 48px auto 40px;
    text-align: center;

    @include a-partir-de(md) {
      text-align: left;
    }
  }

  .non-trouve {
    display: flex;
    flex-direction: column;
    align-items: center;
  }
</style>
