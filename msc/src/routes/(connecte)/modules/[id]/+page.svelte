<script lang="ts">
  import { évènementsDuParcours } from '$msc/parcours-securisation/evenementsDuParcours';
  import ÉvènementsViaModaleParcoursComplet from '$msc/parcours-securisation/evenementsViaModaleParcoursComplet.svelte';
  import InterlocuteursParcoursSecurisation from '$msc/parcours-securisation/InterlocuteursParcoursSecurisation.svelte';
  import LienRetourAuxModules from '$msc/parcours-securisation/LienRetourAuxModules.svelte';
  import MesuresDeModule from '$msc/parcours-securisation/MesuresDeModule.svelte';
  import type { ModuleRéponseApi } from '$msc/parcours-securisation/moduleReponseApi';
  import Progression from '$msc/parcours-securisation/Progression.svelte';
  import RetourUtilisateurSurParcours from '$msc/parcours-securisation/RetourUtilisateurSurParcours.svelte';
  import { profilStore } from '$msc/stores/profil.store';
  import BadgeBêta from '$msc/ui/BadgeBeta.svelte';
  import type { PropriétésFilAriane } from '$msc/ui/filAriane';
  import Héros from '$msc/ui/Heros.svelte';
  import { toasterStore } from '$msc/ui/toasts/toaster.store';
  import Toaster from '$msc/ui/toasts/Toaster.svelte';

  import axios from '@anssi-portail/axios';

  import ClientConnecté from '$lib/ClientConnecte.svelte';

  import type { PageProps } from './$types';
  import ModaleModuleTerminé from './ModaleModuleTermine.svelte';

  const { params }: PageProps = $props();
  let module = $state<ModuleRéponseApi | undefined>(undefined);
  let moduleTerminé = $state(false);
  const totalMesures = $derived(module?.mesures.length ?? 0);
  let animeProgression = $state(false);

  async function chargeModule(signal: AbortSignal) {
    module = undefined;
    moduleTerminé = false;
    animeProgression = false;
    const réponse = await axios.get<ModuleRéponseApi>(`/api/modules/${params.id}`);
    if (signal.aborted) return;
    module = réponse.data;
    évènementsDuParcours.traiteMesurePriseEnCompte(() => {
      toasterStore.succes('Mesure déclarée prise en compte', 'Votre progression a été mise à jour.');
      animeProgression = true;
    });

    évènementsDuParcours.traiteModuleTerminé(() => {
      moduleTerminé = true;
    });
  }

  const progressionActuelle = $derived(module?.mesures.filter((m) => m.estPriseEnCompte).length ?? 0);

  const propriétésFilAriane: PropriétésFilAriane = $derived(
    $profilStore?.parcoursSecurisation.parcoursActuel === 'allégé'
      ? { parents: [], feuille: 'Protéger mon organisation' }
      : {
          parents: [{ nom: 'Protéger mon organisation', lien: '/parcours-complet' }],
          feuille: module?.nom ?? '',
        }
  );
</script>

<div id="module">
  {#key params.id}
    <ClientConnecté surProfilChargé={chargeModule}>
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
    </ClientConnecté>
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
