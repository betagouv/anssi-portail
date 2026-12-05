<script lang="ts">
  import { untrack, type Snippet } from 'svelte';

  import { creeLeFragmentDeNavigation, type FragmentDeNavigation } from '$lib/navigation/fragmentDeNavigation.svelte';

  import ControleSegmente from './ControleSegmente.svelte';

  type Props = {
    elements: {
      id: string;
      titre: string;
      ancre?: string;
      icone?: string;
    }[];
    actif: boolean;
    selecteurSections: string;
    fragmentDeNavigation?: FragmentDeNavigation;
    children?: Snippet;
  };
  let {
    actif,
    elements,
    selecteurSections,
    fragmentDeNavigation = creeLeFragmentDeNavigation(),
    children,
  }: Props = $props();

  // Non-reactive flag : supprime l'observateur pendant les scrolls programmatiques
  let scrollProgrammatique = false;
  let composant = $state<HTMLDivElement | undefined>(undefined);

  const idInitial = () => {
    const ancreCourante = fragmentDeNavigation.section;
    const élémentCorrespondant = elements.find((e) => (e.ancre ?? e.id) === ancreCourante);
    return (élémentCorrespondant ?? elements[0])?.id;
  };
  let idÉlémentSélectionné = $derived(elements[0]?.id);
  const indexActif = $derived(elements.findIndex((e) => e.id === idÉlémentSélectionné));

  const sectionsDuComposant = () => composant?.querySelectorAll(selecteurSections);
  const ancreDeSection = (index: number) => elements[index].ancre ?? elements[index].id;

  // Met à jour le hash sans déclencher de scroll navigateur
  const miseAJourHash = (index: number) => {
    fragmentDeNavigation.changeSection(ancreDeSection(index), true);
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

  const observeLesSections = () => {
    const observateurDIntersection = new IntersectionObserver(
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
    return observateurDIntersection;
  };

  $effect(() => {
    if (!actif) return;
    idÉlémentSélectionné = untrack(idInitial);
    let observateur: IntersectionObserver | undefined;
    let minuterie: ReturnType<typeof setTimeout>;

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
        (sections[indexActif] as HTMLElement | undefined)?.scrollIntoView({ behavior: 'instant', block: 'start' });
      }
      // Démarre l'observateur ; le flag supprime les faux déclenchements initiaux
      observateur = observeLesSections();
      minuterie = setTimeout(() => {
        scrollProgrammatique = false;
      }, 100);
    };

    if (document.readyState === 'complete') {
      untrack(initApresChargement);
    } else {
      window.addEventListener('load', initApresChargement, { once: true });
    }

    return () => {
      window.removeEventListener('load', initApresChargement);
      history.scrollRestoration = scrollRestorationPrecedente;
      clearTimeout(minuterie);
      observateur?.disconnect();
      scrollProgrammatique = false;
    };
  });
</script>

<div class="conteneur">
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
