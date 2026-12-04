<script lang="ts">
  import { DsfrContainer } from '@lab-anssi/ui-kit';
  import { onMount } from 'svelte';

  import { creeLeFragmentDeNavigation as créeLeFragmentDeNavigation } from '$lib/navigation/fragmentDeNavigation.svelte';
  import ÉvènementsViaModaleParcoursComplet from '$lib/parcours-securisation/evenementsViaModaleParcoursComplet.svelte';
  import Progression from '$lib/parcours-securisation/Progression.svelte';
  import RetourUtilisateurSurParcours from '$lib/parcours-securisation/RetourUtilisateurSurParcours.svelte';
  import BadgeBêta from '$lib/ui/BadgeBeta.svelte';
  import type { PropriétésFilAriane } from '$lib/ui/filAriane';
  import Héros from '$lib/ui/Heros.svelte';
  import Lien from '$lib/ui/Lien.svelte';
  import ContrôleSegmenté from '$lib/ui/navigation/ControleSegmente.svelte';

  import type { PageProps } from './$types';
  import VueListeMesures from './VueListeMesures.svelte';
  import VueModule from './VueModule.svelte';

  let { data }: PageProps = $props();
  const modules = $derived(data.modules);
  let monté = $state(false);
  onMount(() => {
    monté = true;
  });

  const totalMesures = $derived(modules.reduce((total, { nombreMesuresTotal }) => (total += nombreMesuresTotal), 0));
  const totalMesuresPrisesEnCompte = $derived(
    modules.reduce((total, { nombreMesuresPrisesEnCompte }) => (total += nombreMesuresPrisesEnCompte), 0)
  );

  let fragmentDeNavigation = créeLeFragmentDeNavigation();

  let vueCourante = $derived(monté ? (fragmentDeNavigation.section ?? 'modules') : 'modules');

  const propriétésFilAriane: PropriétésFilAriane = { feuille: 'Protéger mon organisation' };
</script>

<div id="parcours-complet">
  <Héros
    cacheActions={true}
    cacheIllustration={true}
    cacheTags={true}
    description="6 modules conçus pour protéger votre organisation contre les principaux risques cyber et vous accompagner dans votre mise en conformité avec NIS 2, si vous êtes concerné."
    format="banniere"
    illustrationAlt=""
    illustrationSource=""
    titre="Parcours de sécurisation"
    theme="pastel"
    {propriétésFilAriane}
  >
    {#snippet tags()}
      <BadgeBêta />
    {/snippet}
  </Héros>
  <DsfrContainer>
    <div class="progression-totale">
      <Progression actuel={totalMesuresPrisesEnCompte} max={totalMesures} />
    </div>

    <div class="conteneur-controle-segmente">
      <ContrôleSegmenté
        elements={[
          { id: 'modules', titre: 'Modules', icone: 'layout-grid-line', ancre: 'modules' },
          { id: 'mesures', titre: 'Liste des mesures', icone: 'list-check', ancre: 'mesures' },
        ]}
        bind:idÉlémentSélectionné={vueCourante}
        {fragmentDeNavigation}
      ></ContrôleSegmenté>

      {#if vueCourante === 'mesures'}
        <Lien
          apparence="bouton"
          type="secondaire"
          icone="download-line"
          libelle="Exporter la liste"
          href="/api/mesures.csv"
        />
      {/if}
    </div>

    {#if vueCourante === 'mesures'}
      <VueListeMesures {modules} />
    {:else}
      <VueModule {modules} />
    {/if}
  </DsfrContainer>

  <ÉvènementsViaModaleParcoursComplet peutOuvrir={modules.length > 0} />
  <RetourUtilisateurSurParcours />
</div>

<style lang="scss">
  @use '../../../styles/responsive' as *;

  .progression-totale {
    padding-block: 2rem;
  }

  .conteneur-controle-segmente {
    background: var(--background-default-grey);
    margin-bottom: 2rem;
    display: flex;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 2rem;
  }
</style>
