<script lang="ts">
  import { profilStore } from '@identification/profil.store';

  import EncartAvancementCyberpdepart from './EncartAvancementCyberpdepart.svelte';
  import EncartAvancementParcoursComplet from './EncartAvancementParcoursComplet.svelte';
  import EncartPrésentationParcours from './EncartPresentationParcours.svelte';
</script>

{#if $profilStore}
  {#if !$profilStore.parcoursSecurisation?.parcoursActuel}
    <div>
      <p class="texte-chapo-xl">
        Sélectionnez le parcours adapté à votre organisation et commencez dès maintenant à renforcer votre
        cyber&shy;sécurité.
      </p>
      <EncartPrésentationParcours />
    </div>
  {:else if $profilStore.parcoursSecurisation?.parcoursActuel === 'allégé'}
    <EncartAvancementCyberpdepart />
  {:else}
    <EncartAvancementParcoursComplet />
  {/if}
{/if}
