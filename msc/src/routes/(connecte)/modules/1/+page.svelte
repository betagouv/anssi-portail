<script lang="ts">
  import { onMount } from 'svelte';

  import { évènementsDuParcours } from '$lib/parcours-securisation/evenementsDuParcours';
  import InterlocuteursParcoursSecurisation from '$lib/parcours-securisation/InterlocuteursParcoursSecurisation.svelte';
  import LienRetourAuxModules from '$lib/parcours-securisation/LienRetourAuxModules.svelte';
  import MesuresDeModule from '$lib/parcours-securisation/MesuresDeModule.svelte';
  import BadgeCyberdépart from '$lib/parcours-securisation/module-cyberdepart/BadgeCyberdepart.svelte';
  import Progression from '$lib/parcours-securisation/Progression.svelte';
  import RetourUtilisateurSurParcours from '$lib/parcours-securisation/RetourUtilisateurSurParcours.svelte';
  import Alerte from '$lib/ui/Alerte.svelte';
  import BadgeBêta from '$lib/ui/BadgeBeta.svelte';
  import type { PropriétésFilAriane } from '$lib/ui/filAriane';
  import Héros from '$lib/ui/Heros.svelte';
  import { toasterStore } from '$lib/ui/toasts/toaster.store';
  import Toaster from '$lib/ui/toasts/Toaster.svelte';

  import type { PageProps } from './$types';
  import BasculeParcoursComplet from './BasculeParcoursComplet.svelte';
  import ÉvènementsViaModaleParcoursComplet from './evenementsViaModaleParcoursComplet.svelte';
  import ÉvènementsViaModaleParcoursCyberdepart from './evenementsViaModaleParcoursCyberdepart.svelte';

  let { data }: PageProps = $props();
  const module = $derived(data.module);
  const totalMesures = $derived(module?.mesures.length ?? 0);
  let animeProgression = $state(false);

  onMount(() => {
    if (!module) return;
    évènementsDuParcours.traiteMesurePriseEnCompte(() => {
      toasterStore.succes('Mesure déclarée prise en compte', 'Votre progression a été mise à jour.');
      animeProgression = true;
    });
  });

  const progressionActuelle = $derived(module?.mesures.filter((module) => module.estPriseEnCompte).length ?? 0);
  const badgeDebloqué = $derived(totalMesures > 0 && progressionActuelle >= (module?.cibleBadge ?? 0));
  const parcoursTerminé = $derived(totalMesures > 0 && progressionActuelle === totalMesures);
  const parcoursCyberDépart = $derived(data.profil?.parcoursSecurisation.parcoursActuel === 'allégé');
  const parcoursComplet = $derived(data.profil?.parcoursSecurisation.parcoursActuel === 'complet');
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
        <Progression actuel={progressionActuelle} max={totalMesures} cible={module.cibleBadge} anime={animeProgression}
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
</div>

<style lang="scss">
  .progression {
    padding-block: 2rem;
    gap: 1.5rem;
    display: flex;
    flex-direction: column;
  }
</style>
