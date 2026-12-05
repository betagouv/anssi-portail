<script lang="ts">
  import { afterNavigate } from '$app/navigation';

  import { évènementsDuParcours } from '$lib/parcours-securisation/evenementsDuParcours';
  import ÉvènementsViaModaleParcoursComplet from '$lib/parcours-securisation/evenementsViaModaleParcoursComplet.svelte';
  import InterlocuteursParcoursSecurisation from '$lib/parcours-securisation/InterlocuteursParcoursSecurisation.svelte';
  import LienRetourAuxModules from '$lib/parcours-securisation/LienRetourAuxModules.svelte';
  import MesuresDeModule from '$lib/parcours-securisation/MesuresDeModule.svelte';
  import Progression from '$lib/parcours-securisation/Progression.svelte';
  import RetourUtilisateurSurParcours from '$lib/parcours-securisation/RetourUtilisateurSurParcours.svelte';
  import BadgeBêta from '$lib/ui/BadgeBeta.svelte';
  import type { PropriétésFilAriane } from '$lib/ui/filAriane';
  import Héros from '$lib/ui/Heros.svelte';
  import { toasterStore } from '$lib/ui/toasts/toaster.store';
  import Toaster from '$lib/ui/toasts/Toaster.svelte';

  import type { PageProps } from './$types';
  import ModaleModuleTerminé from './ModaleModuleTermine.svelte';

  let { data, params }: PageProps = $props();
  const module = $derived(data.module);
  let moduleTerminé = $state(false);
  const totalMesures = $derived(module?.mesures.length ?? 0);
  let animeProgression = $state(false);

  afterNavigate(({ from, to }) => {
    if (from?.url.pathname === to?.url.pathname) return;
    moduleTerminé = false;
    animeProgression = false;
    if (!module) return;
    évènementsDuParcours.traiteMesurePriseEnCompte(() => {
      toasterStore.succes('Mesure déclarée prise en compte', 'Votre progression a été mise à jour.');
      animeProgression = true;
    });

    évènementsDuParcours.traiteModuleTerminé(() => {
      moduleTerminé = true;
    });
  });

  const progressionActuelle = $derived(module?.mesures.filter((m) => m.estPriseEnCompte).length ?? 0);

  const propriétésFilAriane: PropriétésFilAriane = $derived(
    data.profil?.parcoursSecurisation.parcoursActuel === 'allégé'
      ? { parents: [], feuille: 'Protéger mon organisation' }
      : {
          parents: [{ nom: 'Protéger mon organisation', lien: '/parcours-complet' }],
          feuille: module?.nom ?? '',
        }
  );
</script>

<div id="module">
  {#key params.id}
    <Toaster />
    <Héros
      cacheActions={true}
      cacheIllustration={true}
      cacheTags={true}
      description={module?.description ?? ''}
      format="banniere"
      illustrationAlt=""
      illustrationSource=""
      titre={module?.nom ?? ''}
      theme="clair"
      {propriétésFilAriane}
    >
      {#snippet tags()}
        <BadgeBêta />
      {/snippet}
    </Héros>

    <ModaleModuleTerminé bind:estOuverte={moduleTerminé} />

    <dsfr-container>
      <div class="progression">
        <LienRetourAuxModules />
        {#if module}
          <Progression
            actuel={progressionActuelle}
            max={totalMesures}
            cible={module.cibleBadge}
            anime={animeProgression}
          />
        {/if}
      </div>
    </dsfr-container>

    <MesuresDeModule mesures={module?.mesures ?? []} />
    <InterlocuteursParcoursSecurisation />
    <ÉvènementsViaModaleParcoursComplet peutOuvrir={!!module && !moduleTerminé} />
    <RetourUtilisateurSurParcours />
  {/key}
</div>

<style lang="scss">
  .progression {
    padding-block: 2rem;
    gap: 1.5rem;
    display: flex;
    flex-direction: column;
  }
</style>
