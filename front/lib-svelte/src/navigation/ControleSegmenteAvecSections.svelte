<script lang="ts">
  import { onMount, untrack, type Snippet } from 'svelte';

  import ControleSegmente from './ControleSegmente.svelte';
  import { creeLeFragmentDeNavigation, type FragmentDeNavigation } from './fragmentDeNavigation.svelte';

  type Props = {
    elements: {
      id: string;
      titre: string;
      ancre?: string;
      icone?: string;
    }[];
    selecteurSections: string;
    fragmentDeNavigation?: FragmentDeNavigation;
    children?: Snippet;
  };
  let { elements, selecteurSections, fragmentDeNavigation = creeLeFragmentDeNavigation(), children }: Props = $props();

  // Non-reactive flag : supprime l'observateur pendant les scrolls programmatiques
  let scrollProgrammatique = false;
  let composant = $state<HTMLDivElement | undefined>(undefined);
  let conteneurControle = $state<HTMLDivElement | undefined>(undefined);
  let observateurDIntersection: IntersectionObserver;

  const idInitial = () => {
    const ancreCourante = fragmentDeNavigation.section;
    const élémentCorrespondant = elements.find((e) => (e.ancre ?? e.id) === ancreCourante);
    return (élémentCorrespondant ?? elements[0])?.id;
  };
  let idÉlémentSélectionné = $state(untrack(idInitial));
  const indexActif = $derived(elements.findIndex((e) => e.id === idÉlémentSélectionné));

  const sectionsDuComposant = () => composant?.querySelectorAll(selecteurSections);
  const ancreDeSection = (index: number) => elements[index].ancre ?? elements[index].id;

  // Met à jour le hash sans navigation : une navigation vers le fragment donnerait le focus à la
  // section portant cet id, et le contrôle segmenté perdrait le focus clavier
  const miseAJourHash = (index: number) => {
    const ancre = ancreDeSection(index);
    fragmentDeNavigation.changeSection(ancre, false);
    history.replaceState(history.state, '', `#${ancre}`);
  };

  // Scroll programmatique vers une section, avec suppression temporaire de l'observateur
  const scrollVersSection = (index: number, behavior: ScrollBehavior = 'smooth') => {
    const sections = sectionsDuComposant();
    const section = sections?.[index];
    if (!section) return;

    scrollProgrammatique = true;
    section.scrollIntoView({ behavior, block: 'start' });

    document.addEventListener('scrollend', () => (scrollProgrammatique = false), { once: true });
  };

  // Appelé par ControleSegmente au clic utilisateur (remplace la mise à jour du hash par défaut)
  const lorsDuClic = (index: number) => {
    miseAJourHash(index);
    scrollVersSection(index, 'smooth');
  };

  const sélecteurFocalisable =
    'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  // Parcourt aussi le shadow DOM des web components et le contenu projeté dans leurs slots
  const premierÉlémentFocalisable = (racine: Element | ShadowRoot): HTMLElement | undefined => {
    const enfants =
      racine instanceof HTMLSlotElement && racine.assignedElements().length > 0
        ? racine.assignedElements({ flatten: true })
        : Array.from(racine.children);
    for (const enfant of enfants) {
      if (enfant instanceof HTMLElement && enfant.matches(sélecteurFocalisable) && enfant.checkVisibility()) {
        return enfant;
      }
      const trouvé = premierÉlémentFocalisable(enfant.shadowRoot ?? enfant);
      if (trouvé) return trouvé;
    }
    return undefined;
  };

  // Le contrôle sert à aller à une section : Tab mène au premier élément focalisable de la section
  // choisie, comme après un lien d'ancre, plutôt qu'au contenu de la première section
  const tabulationVersLaSection = (evenement: KeyboardEvent) => {
    if (evenement.key !== 'Tab' || evenement.shiftKey || evenement.altKey || evenement.ctrlKey || evenement.metaKey) {
      return;
    }
    const section = sectionsDuComposant()?.[indexActif];
    const cible = section ? premierÉlémentFocalisable(section) : undefined;
    if (!cible) return;
    evenement.preventDefault();
    cible.focus();
  };

  $effect(() => {
    if (!conteneurControle) return;
    const conteneur = conteneurControle;
    conteneur.addEventListener('keydown', tabulationVersLaSection);
    return () => conteneur.removeEventListener('keydown', tabulationVersLaSection);
  });

  const observeLesSections = () => {
    observateurDIntersection = new IntersectionObserver(
      (entries) => {
        if (scrollProgrammatique) return;
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const sections = Array.from(sectionsDuComposant() ?? []);
            const idx = sections.indexOf(entry.target as HTMLElement);
            if (idx >= 0) {
              miseAJourHash(idx);
              idÉlémentSélectionné = elements[idx].id;
            }
          }
        }
      },
      { rootMargin: '-30% 0% -62% 0%' }
    );
    sectionsDuComposant()?.forEach((s) => observateurDIntersection.observe(s));
  };

  onMount(() => {
    // Désactive la restauration automatique du scroll par le navigateur pour que notre
    // scroll programmatique vers la section cible ne soit pas écrasé par la position
    // sauvegardée dans l'historique (cause du léger scroll vers le haut à l'entrée).
    const scrollRestorationPrecedente = history.scrollRestoration;
    history.scrollRestoration = 'manual';

    const initApresChargement = () => {
      // Scroll instantané vers la section cible une fois la page entièrement chargée
      // (évite les décalages de layout dus aux images/fonts en cours de chargement)
      scrollProgrammatique = true;
      const sections = sectionsDuComposant();
      if (sections) {
        (sections[indexActif] as HTMLElement).scrollIntoView({ behavior: 'instant', block: 'start' });
      }
      // Démarre l'observateur ; le flag supprime les faux déclenchements initiaux
      observeLesSections();
      setTimeout(() => {
        scrollProgrammatique = false;
      }, 100);
    };

    if (document.readyState === 'complete') {
      initApresChargement();
    } else {
      window.addEventListener('load', initApresChargement, { once: true });
    }

    return () => {
      window.removeEventListener('load', initApresChargement);
      history.scrollRestoration = scrollRestorationPrecedente;
      sectionsDuComposant()?.forEach((s) => observateurDIntersection?.unobserve(s));
    };
  });
</script>

<div class="conteneur" bind:this={conteneurControle}>
  <ControleSegmente {elements} bind:idÉlémentSélectionné {fragmentDeNavigation} {lorsDuClic}></ControleSegmente>
</div>
<div bind:this={composant}>
  {@render children?.()}
</div>

<style>
  .conteneur {
    padding-block: 1rem;
    background: var(--background-default-grey);
    position: sticky;
    top: 0;
    z-index: calc(var(--ground) + 751);

    display: grid;
    place-items: center;
  }
</style>
