<script lang="ts">
  import { évènementsDuParcours } from '$msc/parcours-securisation/evenementsDuParcours';
  import InterlocuteursParcoursSecurisation from '$msc/parcours-securisation/InterlocuteursParcoursSecurisation.svelte';
  import LienRetourAuxModules from '$msc/parcours-securisation/LienRetourAuxModules.svelte';
  import MesuresDeModule from '$msc/parcours-securisation/MesuresDeModule.svelte';
  import BadgeCyberdépart from '$msc/parcours-securisation/module-cyberdepart/BadgeCyberdepart.svelte';
  import type { ModuleRéponseApi } from '$msc/parcours-securisation/moduleReponseApi';
  import Progression from '$msc/parcours-securisation/Progression.svelte';
  import RetourUtilisateurSurParcours from '$msc/parcours-securisation/RetourUtilisateurSurParcours.svelte';
  import { profilStore } from '$msc/stores/profil.store';
  import Alerte from '$msc/ui/Alerte.svelte';
  import BadgeBêta from '$msc/ui/BadgeBeta.svelte';
  import type { PropriétésFilAriane } from '$msc/ui/filAriane';
  import Héros from '$msc/ui/Heros.svelte';
  import { toasterStore } from '$msc/ui/toasts/toaster.store';
  import Toaster from '$msc/ui/toasts/Toaster.svelte';

  import axios from '@anssi-portail/axios';

  import ClientConnecté from '$lib/ClientConnecte.svelte';

  import BasculeParcoursComplet from './BasculeParcoursComplet.svelte';
  import ÉvènementsViaModaleParcoursComplet from './evenementsViaModaleParcoursComplet.svelte';
  import ÉvènementsViaModaleParcoursCyberdepart from './evenementsViaModaleParcoursCyberdepart.svelte';

  let module = $state<ModuleRéponseApi | undefined>(undefined);
  const totalMesures = $derived(module?.mesures.length ?? 0);
  let animeProgression = $state(false);

  async function chargeModule(signal: AbortSignal) {
    const réponse = await axios.get<ModuleRéponseApi>(`/api/modules/1`);
    if (signal.aborted) return;
    module = réponse.data;
    évènementsDuParcours.traiteMesurePriseEnCompte(() => {
      toasterStore.succes('Mesure déclarée prise en compte', 'Votre progression a été mise à jour.');
      animeProgression = true;
    });
  }

  const progressionActuelle = $derived(module?.mesures.filter((module) => module.estPriseEnCompte).length ?? 0);
  const badgeDebloqué = $derived(totalMesures > 0 && progressionActuelle >= (module?.cibleBadge ?? 0));
  const parcoursTerminé = $derived(totalMesures > 0 && progressionActuelle === totalMesures);
  const parcoursCyberDépart = $derived($profilStore?.parcoursSecurisation.parcoursActuel === 'allégé');
  const parcoursComplet = $derived($profilStore?.parcoursSecurisation.parcoursActuel === 'complet');
  const propriétésFilAriane: PropriétésFilAriane = $derived(
    parcoursComplet
      ? {
          parents: [{ nom: 'Protéger mon organisation', lien: '/parcours-complet' }],
          feuille: module?.nom ?? '',
        }
      : { parents: [], feuille: 'Protéger mon organisation' }
  );
</script>

<div id="module-cyberdepart">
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
      theme="pastel"
      {propriétésFilAriane}
    >
      {#snippet tags()}
        <BadgeBêta />
      {/snippet}
    </Héros>

    {#if parcoursCyberDépart}
      <ÉvènementsViaModaleParcoursCyberdepart peutOuvrir={!!module} />
    {:else if parcoursComplet}
      <ÉvènementsViaModaleParcoursComplet peutOuvrir={!!module} />
    {/if}

    <dsfr-container>
      <div class="progression">
        <LienRetourAuxModules />
        {#if parcoursTerminé && !parcoursComplet}
          <BasculeParcoursComplet />
        {:else if badgeDebloqué && !parcoursTerminé}
          <Alerte type="information" taille="md" titre="">
            Complétez votre progression et accédez à des mesures plus avancées pour renforcer vos pratiques, mieux
            structurer vos actions et améliorer votre protection dans la durée.
          </Alerte>
        {/if}
        {#if module}
          <Progression
            actuel={progressionActuelle}
            max={totalMesures}
            cible={module.cibleBadge}
            anime={animeProgression}
          ></Progression>
        {/if}
        {#if badgeDebloqué}
          <BadgeCyberdépart niveauTitre={2} />
        {/if}
      </div>
    </dsfr-container>
    <RetourUtilisateurSurParcours />

    <MesuresDeModule mesures={module?.mesures ?? []} />
    <InterlocuteursParcoursSecurisation />
  </ClientConnecté>
</div>

<style lang="scss">
  .progression {
    padding-block: 2rem;
    gap: 1.5rem;
    display: flex;
    flex-direction: column;
  }
</style>
