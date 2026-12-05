<script lang="ts">
  import type { ProfilNavigation } from '$lib/profils/profil';

  import type { PageData } from '../$types';
  import EncartAvancementCyberpdepart from './EncartAvancementCyberpdepart.svelte';
  import EncartAvancementParcoursComplet from './EncartAvancementParcoursComplet.svelte';
  import EncartPrésentationParcours from './EncartPresentationParcours.svelte';

  let {
    parcours,
    cyberdépart,
    parcoursComplet,
  }: Pick<PageData, 'cyberdépart' | 'parcoursComplet'> & {
    parcours: ProfilNavigation['parcoursSecurisation']['parcoursActuel'];
  } = $props();
</script>

{#if !parcours}
  <div>
    <p class="texte-chapo-xl">
      Sélectionnez le parcours adapté à votre organisation et commencez dès maintenant à renforcer votre cybersécurité.
    </p>
    <EncartPrésentationParcours />
  </div>
{:else if parcours === 'allégé' && cyberdépart}
  <EncartAvancementCyberpdepart {...cyberdépart} />
{:else if parcours === 'complet' && parcoursComplet}
  <EncartAvancementParcoursComplet {...parcoursComplet} />
{/if}
