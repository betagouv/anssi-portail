<script lang="ts">
  import { onMount, setContext } from 'svelte';
  import { writable } from 'svelte/store';

  import BoutonFavori from '$lib/favoris/BoutonFavori.svelte';
  import type { ProfilNavigation } from '$lib/stores/profil';
  import Lien from '$lib/ui/Lien.svelte';
  import { détecteRendu } from '$lib/utils/rendu.svelte';

  import { contenus } from './contenus';
  import type { Fiche } from './registre';

  let { id, slug, fiche, profil }: { id: string; slug: string; fiche: Fiche; profil?: ProfilNavigation } = $props();
  const Explication = $derived(contenus[slug]);
  const PublicCible = $derived(contenus[`${slug}-public`]);
  let media = $state<HTMLVideoElement>();
  let modale = $state<HTMLElement & { opened: boolean }>();
  function ouvreVidéo(lien: string) {
    if (!media || !modale) return;
    media.src = lien;
    modale.opened = true;
    void media.play().catch(() => undefined);
  }
  const rendu = détecteRendu();
  const illustration = $derived('/assets/images/illustrations-services/' + fiche.illustration);
  const sections = [
    { id: 'explication', nom: 'De quoi s’agit-il ?' },
    { id: 'cible', nom: 'Qui peut utiliser ce service ?' },
  ];
  let active = $state('explication');
  let menu: HTMLDetailsElement;
  const suitLeFragment = () => {
    active = location.hash.slice(1) || 'explication';
    if (menu) menu.open = false;
  };

  const favoris = writable<string[]>([]);
  setContext('favorisMSC', {
    subscribe: favoris.subscribe,
    ajoute: (id: string) => favoris.update((liste) => [...liste, id]),
    retire: (id: string) => favoris.update((liste) => liste.filter((élément) => élément !== id)),
  });
  let favorisChargés = $state(false);
  onMount(async () => {
    suitLeFragment();
    if (!profil) return;
    try {
      const réponse = await fetch('/api/favoris');
      if (!réponse.ok) throw new Error('Lecture des favoris impossible');
      favoris.set(await réponse.json());
    } finally {
      favorisChargés = true;
    }
  });
</script>

<svelte:window onhashchange={suitLeFragment} />

<lab-anssi-bandeau-page
  avec-fil-ariane=""
  description={fiche.description}
  liens-fil-ariane={JSON.stringify([
    { id: 'noeud-accueil', label: 'Accueil', href: '/' },
    { id: 'noeud-catalogue', label: 'Guides et ressources', href: '/catalogue' },
    { id: fiche.nom, label: fiche.nom },
  ])}
  titre={fiche.nom}
  url-image={illustration}
  sans-image={rendu.estBureau ? undefined : ''}
  theme="clair"
  type="fiche"
>
  <h1 slot="seo">{fiche.nom}</h1>
  <p slot="seo">{fiche.description}</p>
  <ol slot="seo">
    <li><a rel="external" href="/">Accueil</a></li>
    <li><a rel="external" href="/catalogue">Les services et ressources cyber</a></li>
    <li>{fiche.nom}</li>
  </ol>
  {#if fiche.typologie === 'service' || fiche.typologie === 'outil'}
    <div slot="badgesgroup">
      {#if fiche.typologie === 'service'}
        <dsfr-badge has-icon icon="shake-hands-fill" type="accent" accent="yellow-tournesol" size="sm" label="Service"
        ></dsfr-badge>
      {:else}
        <dsfr-badge has-icon icon="mac-fill" type="accent" accent="pink-tuile" size="sm" label="Outil"></dsfr-badge>
      {/if}
    </div>
  {/if}
  {#if fiche.lien}
    <div slot="buttonsgroup">
      <Lien
        apparence="bouton"
        href={fiche.lien}
        source="Page produit"
        cible={fiche.nom}
        libelle="Accéder au service"
        taille="lg"
      />
    </div>
  {/if}
</lab-anssi-bandeau-page>

{#snippet sommaire()}
  <ul>
    {#each sections as section (section.id)}
      <li class:actif={active === section.id}><a href={'#' + section.id}>{section.nom}</a></li>
    {/each}
  </ul>
{/snippet}
<div class="sommaire sommaire-replie">
  <details bind:this={menu}>
    <summary>
      <span class="entete-filtres">
        <img class="menu" src="/assets/images/icone-menu-lateral.svg" width="16" height="16" alt="" /><span
          id="section-active"
        >
          {sections.find((section) => section.id === active)?.nom ?? sections[0].nom}
        </span><img class="chevron" src="/assets/images/icone-chevron-bas.svg" width="16" height="16" alt="" />
      </span>
    </summary>
    {@render sommaire()}
  </details>
</div>
<dsfr-container class="article">
  <div class="contenu-section">
    <div class="sommaire sommaire-deplie">
      {@render sommaire()}
      <span>TAGS</span>
      <div class="labels">
        {#each fiche.sources as source (source)}<span>{source}</span>{/each}
      </div>
    </div>
    <div class="contenu-article">
      <section class="explication" id="explication">
        <img src={illustration} width="868" alt="Capture d’écran" />
        <div class="actions">
          <div id="bouton-favori">
            {#if !profil || favorisChargés}<BoutonFavori idItem={id} />{/if}
          </div>
        </div>
        <h2>De quoi s'agit-il&#8239;?</h2>
        {#if Explication}<Explication />{/if}
        {#if fiche.lien}<Lien
            apparence="bouton"
            href={fiche.lien}
            source="Page produit"
            cible={fiche.nom}
            libelle="Accéder au service"
            taille="lg"
          />{/if}
      </section>
      <section class="cible" id="cible">
        <h2>Qui peut utiliser ce service&#8239;?</h2>
        {#if PublicCible}<span><PublicCible /></span>{/if}
        {#if fiche.cartes?.length}
          <div class="cartes">
            {#each fiche.cartes as carte (carte.lien)}
              <div class="carte lien" class:video={carte.video}>
                {#snippet contenuCarte()}
                  <div class="illustration">
                    <img src={`/assets/images/illustrations-services/${carte.illustration}`} alt="" />
                  </div>
                  <span>{carte.titre}</span>
                {/snippet}
                {#if carte.video}
                  <button type="button" onclick={() => ouvreVidéo(carte.lien)}>{@render contenuCarte()}</button>
                {:else}
                  <a href={carte.lien} target="_blank" rel="noopener external">{@render contenuCarte()}</a>
                {/if}
              </div>
            {/each}
          </div>
          <dsfr-modal
            id="modale-video"
            title="Présentation vidéo"
            size="lg"
            bind:this={modale}
            onclose={() => media?.pause()}
          >
            <video bind:this={media} controls></video>
          </dsfr-modal>
        {/if}
      </section>
      <div class="haut-de-page"><Lien href="#haut-de-page" libelle="Haut de page" /></div>
    </div>
  </div>
</dsfr-container>

<style lang="scss">
  @use 'responsive' as *;

  .article {
    padding: 40px 0 0;

    @include a-partir-de(lg) {
      padding-top: 48px;
    }

    .contenu-section {
      display: flex;
      flex-direction: column;

      @include a-partir-de(lg) {
        flex-direction: row;
        gap: 32px;
      }
    }
  }

  .sommaire-replie {
    z-index: calc(var(--ground) + 751);

    details {
      ul {
        list-style-type: none;
        padding: 0;

        li {
          border-bottom: 1px solid var(--border-default-grey);
          padding-top: 12px;
          padding-bottom: 12px;

          &.actif {
            background: #fff7db;

            a {
              border-left: 2px solid var(--sommaire-actif-indicateur-couleur);
              padding-left: 14px;
              border-bottom: none;
            }
          }

          a {
            text-decoration: none;
            color: var(--noir);
            padding-left: 16px;
            display: inline-block;
            border-bottom: none;
          }
        }
      }
    }
  }

  .sommaire-deplie {
    display: none;
    width: 300px;
    flex: 0 0 auto;
    align-self: flex-start;

    @include a-partir-de(lg) {
      display: flex;
      flex-direction: column;
      position: sticky;
      top: 0;
    }

    ul {
      list-style-type: none;
      padding: 0;
      margin: 0 0 40px;

      li {
        padding-top: 12px;
        padding-bottom: 12px;

        &.actif {
          font-weight: bold;

          a {
            border-left: 2px solid var(--sommaire-actif-indicateur-couleur);
            padding-left: 6px;
          }
        }

        a {
          border-bottom: none;
          text-decoration: none;
          color: var(--noir);
          padding-left: 8px;
          display: inline-block;
        }
      }
    }

    span {
      margin-bottom: 16px;
      font-size: 0.85rem;
      line-height: 1.5rem;
    }
  }

  .explication {
    padding: 0 0 8px;

    @include a-partir-de(xxl) {
      padding-top: 0;
      h2 {
        margin-top: 0;
      }
    }

    img {
      width: 100%;

      @include a-partir-de(lg) {
        display: none;
      }
    }
  }

  #bouton-favori {
    float: right;
  }

  .explication :global {
    table {
      width: 100%;
      min-width: 36rem; // mobile : le .table-wrapper assure le défilement horizontal
      table-layout: fixed;
      border-collapse: collapse;
      border-spacing: 0;
      border: 1px solid var(--border-default-grey);
      font-family: 'Marianne', arial, sans-serif;
      font-size: 0.875rem;
      line-height: 1.25rem;
      color: var(--text-default-grey);
      background-color: #fff;
      caption-side: top;

      @include a-partir-de(sm) {
        font-size: 1rem;
        line-height: 1.5rem;
      }

      @include a-partir-de(md) {
        min-width: 0; // le tableau tient dans la page, plus de défilement
      }
    }

    caption {
      text-align: left;
      font-weight: 700;
      font-size: 1rem;
      line-height: 1.5rem;
      padding-bottom: 0.75rem;

      @include a-partir-de(md) {
        font-size: 1.125rem;
        line-height: 1.75rem;
        padding-bottom: 1rem;
      }
    }

    th,
    td {
      padding: 0.5rem 0.75rem;
      text-align: left;
      vertical-align: top;
      overflow-wrap: anywhere;
      border-left: 1px solid var(--border-default-grey);
      border-right: 1px solid var(--border-default-grey);

      @include a-partir-de(sm) {
        padding: 0.75rem 1rem;
      }

      @include a-partir-de(lg) {
        padding: 1rem 1.5rem;
      }
    }

    thead th {
      background-color: var(--background-contrast-grey);
      font-weight: 700;
      border-bottom: 2px solid var(--border-plain-grey);

      // 1ère colonne étroite, les 2 autres se partagent le reste (42,5 % chacune)
      &:first-child {
        width: 15%;
      }
    }

    tbody th,
    tbody td {
      border-bottom: 1px solid var(--border-default-grey);
    }

    // Première colonne en en-tête de ligne
    tbody td:first-child,
    tbody th[scope='row'] {
      font-weight: 700;
      background-color: var(--background-contrast-grey);
    }
  }

  .cible {
    margin-bottom: 8px;

    .cartes {
      margin-top: 40px;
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

  .cartes {
    display: flex;
    flex-direction: row;
    gap: 22px;
    flex-wrap: wrap;
  }

  .carte.lien {
    display: flex;
    width: 286px;
    flex-direction: column;
    border: 1px solid var(--border-default-grey);
    border-radius: 8px;

    @include a-partir-de(md) {
      width: 320px;
    }

    .illustration {
      border-top-left-radius: 8px;
      border-top-right-radius: 8px;
      display: flex;
      height: 168px;
      align-items: center;
      justify-content: center;
      padding: 0 34px;

      img {
        width: 100%;
      }
    }

    &.video {
      .illustration {
        position: relative;
      }

      .illustration:after {
        content: '';
        position: absolute;
        background: rgba(0, 0, 0, 0.35) url('/assets/images/icone-video.svg') no-repeat center;
        background-size: 60px 60px;
        border-top-left-radius: 8px;
        border-top-right-radius: 8px;
        left: 0;
        top: 0;
        width: 100%;
        height: 100%;
      }
    }

    a,
    button {
      display: flex;
      flex-direction: column;
      color: var(--noir);
      font-size: 1.25rem;
      font-weight: bold;
      line-height: 1.75rem;
      flex: 1;
      align-items: stretch;
      cursor: pointer;
      text-decoration: none;
      width: auto;
      border: none;

      span {
        display: flex;
        padding: 24px;
        flex: 1;
      }
    }

    a {
      gap: 0;

      &:after {
        align-self: end;
        margin: 0 24px 24px 0;
      }
    }

    button {
      padding: 0;
      background-color: transparent;
      text-align: left;
    }
  }

  .haut-de-page {
    margin: 0 auto 40px;
    text-align: center;

    @include a-partir-de(md) {
      text-align: left;
    }

    :global(a)::before {
      content: '';
      background: url('/assets/images/icone-fleche-pleine.svg');
      width: 16px;
      height: 16px;
      margin-left: auto;
    }
  }

  #modale-video {
    video {
      display: block;
      width: 100%;
    }
  }
</style>
