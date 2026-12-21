<script lang="ts">
  import { onMount, tick } from 'svelte';

  import type { CibleChamp } from '../document/ciblesChamps';
  import type { AncreSection, BlocPssi, DocumentPssi } from '../document/document.types';
  import { pagine, type BlocMesuré, type PagePaginée, type UnitéMesurée } from '../document/pagination';
  import type { NuméroÉtape } from '../etat/etatPssi.types';
  import BlocApercu from './BlocApercu.svelte';
  import PageApercu from './PageApercu.svelte';

  type Props = {
    document: DocumentPssi;
    /** Étape du formulaire : l'aperçu défile vers la section du document qui lui correspond. */
    étape: NuméroÉtape;
    surChampÀCompléter: (cible: CibleChamp) => void;
    /** Plus grand rapport de réduction des pages ; 1 pour les afficher à leur taille réelle quand la place le permet. */
    zoomMaximal?: number;
  };

  const { document: documentCourant, étape, surChampÀCompléter, zoomMaximal = 0.6 }: Props = $props();

  const délaiRecalcul = 150;

  const ancresParÉtape: Record<NuméroÉtape, AncreSection> = {
    1: 'perimetre',
    2: 'gouvernance',
    3: 'objectifs',
    4: 'exigences',
    5: 'revue',
  };

  let zone: HTMLDivElement | undefined = $state();
  let pagesAffichées: HTMLDivElement | undefined = $state();
  let gabarit: HTMLElement | undefined = $state();
  let gabaritContenu: HTMLElement | undefined = $state();
  let contenuMesuré: HTMLElement | undefined = $state();

  /** Les pages sont calculées pour un document précis : on garde les deux ensemble pour qu'ils restent cohérents. */
  let résultat: { document: DocumentPssi; pages: PagePaginée[] } | undefined = $state();
  let zoom = $state(1);
  let largeurPage = 0;
  let minuteur: ReturnType<typeof setTimeout> | undefined;

  const valeur = (propriété: string) => Number.parseFloat(propriété) || 0;

  const mesureUnité = (élément: Element): UnitéMesurée => {
    const style = getComputedStyle(élément);
    return {
      hauteur: élément.getBoundingClientRect().height,
      margeHaut: valeur(style.marginTop),
      margeBas: valeur(style.marginBottom),
    };
  };

  const mesureBloc = (bloc: BlocPssi, élément: Element): BlocMesuré => {
    switch (bloc.type) {
      case 'titre':
        return { type: 'titre', unité: mesureUnité(élément) };
      case 'liste': {
        const { margeHaut, margeBas } = mesureUnité(élément);
        return { type: 'liste', éléments: [...élément.children].map(mesureUnité), margeHaut, margeBas };
      }
      case 'tableau': {
        const { hauteur, margeHaut, margeBas } = mesureUnité(élément);
        const entête = élément.querySelector('thead')!.getBoundingClientRect().height;
        const lignes = [...élément.querySelectorAll('tbody tr')].map((ligne) => ligne.getBoundingClientRect().height);
        const hauteurFixe = Math.max(0, hauteur - entête - lignes.reduce((total, ligne) => total + ligne, 0));
        return { type: 'tableau', entête, lignes, hauteurFixe, margeHaut, margeBas };
      }
      default:
        return { type: 'insécable', unité: mesureUnité(élément) };
    }
  };

  const ajusteZoom = () => {
    if (!zone || largeurPage === 0) return;
    const style = getComputedStyle(zone);
    const largeurDisponible = zone.clientWidth - valeur(style.paddingLeft) - valeur(style.paddingRight);
    zoom = Math.min(zoomMaximal, Math.max(0, largeurDisponible) / largeurPage);
  };

  const défileVersSection = (étapeCible: NuméroÉtape) => {
    const cible = pagesAffichées?.querySelector(`[data-ancre="${ancresParÉtape[étapeCible]}"]`);
    if (!zone || !cible) return;
    const marge = valeur(getComputedStyle(zone).paddingTop);
    const haut = zone.scrollTop + cible.getBoundingClientRect().top - zone.getBoundingClientRect().top - marge;
    zone.scrollTo({ top: Math.max(0, Math.min(haut, zone.scrollHeight - zone.clientHeight)), behavior: 'instant' });
  };

  const recalcule = async () => {
    await tick();
    if (!gabarit || !gabaritContenu || !contenuMesuré) return;
    const documentMesuré = documentCourant;
    const éléments = [...contenuMesuré.children];
    const blocs = documentMesuré.blocs.map((bloc, index) => mesureBloc(bloc, éléments[index]));
    const premierCalcul = !résultat;
    largeurPage = gabarit.getBoundingClientRect().width;
    résultat = { document: documentMesuré, pages: pagine(blocs, gabaritContenu.getBoundingClientRect().height) };
    ajusteZoom();
    if (premierCalcul && étape !== 1) {
      await tick();
      défileVersSection(étape);
    }
  };

  // Le premier calcul est immédiat ; les suivants attendent la fin de la frappe.
  $effect(() => {
    void documentCourant;
    clearTimeout(minuteur);
    minuteur = setTimeout(recalcule, résultat ? délaiRecalcul : 0);
    return () => clearTimeout(minuteur);
  });

  // Le facteur de zoom est transmis au CSS par une variable posée via le CSSOM, sans attribut `style` dans le balisage.
  $effect(() => {
    pagesAffichées?.style.setProperty('--zoom', String(zoom));
  });

  let étapePrécédente: NuméroÉtape | undefined;
  $effect(() => {
    const étapeCourante = étape;
    const aChangé = étapePrécédente !== undefined && étapePrécédente !== étapeCourante;
    étapePrécédente = étapeCourante;
    if (!aChangé) return;
    tick().then(() => défileVersSection(étapeCourante));
  });

  onMount(() => {
    if (!zone) return;
    const observateur = new ResizeObserver(ajusteZoom);
    observateur.observe(zone);
    return () => observateur.disconnect();
  });
</script>

<!-- Zone défilante : le focus clavier permet de la parcourir sans souris. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div class="zone" role="region" aria-label="Aperçu du document" tabindex="0" bind:this={zone}>
  <div class="pages" bind:this={pagesAffichées}>
    {#each résultat?.pages ?? [] as page, index (index)}
      <PageApercu numéro={index + 1} total={résultat?.pages.length} étendue={page.étendue}>
        {#each page.fragments as fragment, indexFragment (indexFragment)}
          <BlocApercu
            bloc={résultat!.document.blocs[fragment.indexBloc]}
            plage={fragment.sorte === 'plage' ? fragment : undefined}
            {surChampÀCompléter}
          />
        {/each}
      </PageApercu>
    {/each}
  </div>
</div>

<!-- Rendu invisible utilisé pour mesurer les blocs et la page, hors de la zone réduite par le zoom. -->
<div class="mesure" aria-hidden="true" inert>
  <PageApercu bind:élément={gabarit} bind:élémentContenu={gabaritContenu} />
  <PageApercu hauteurLibre bind:élémentContenu={contenuMesuré}>
    {#each documentCourant.blocs as bloc, index (index)}
      <BlocApercu {bloc} surChampÀCompléter={() => {}} />
    {/each}
  </PageApercu>
</div>

<style lang="scss">
  .zone {
    background: var(--background-alt-grey);
    max-height: var(--hauteur-maximale-apercu, none);
    overflow-x: hidden;
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: 1rem;
  }

  .pages {
    margin: 0 auto;
    width: 49.625rem;
    zoom: var(--zoom, 1);
  }

  .mesure {
    height: 0;
    left: -200vw;
    overflow: hidden;
    pointer-events: none;
    position: absolute;
    top: 0;
    visibility: hidden;
  }
</style>
