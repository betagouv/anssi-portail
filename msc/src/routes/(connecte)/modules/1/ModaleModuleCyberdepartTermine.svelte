<script lang="ts">
  import Bouton from '$msc/ui/Bouton.svelte';
  import CanonÀConfetti from '$msc/ui/CanonAConfetti.svelte';
  import Lien from '$msc/ui/Lien.svelte';
  import Modale from '$msc/ui/Modale.svelte';
  import { onMount } from 'svelte';

  type Props = {
    estOuverte: boolean;
    surFermeture?: () => void;
  };

  let { estOuverte = $bindable(), surFermeture }: Props = $props();
  let pageSource = $state('');

  onMount(() => {
    pageSource = `${window.location.pathname}-modale-module-cyberdepart-termine`;
  });
</script>

<Modale bind:estOuverte {surFermeture} titre="🎉 Bravo&#8239;!">
  <div class="corps">
    <p class="texte-standard-md">
      Vous avez appliqué les 12 mesures du Cyberdépart. Vous avez posé les bases de votre cybersécurité.
    </p>
    <p class="texte-standard-md">
      <strong>Continuez votre progression&nbsp;:</strong> 5 modules complémentaires vous attendent pour renforcer la protection
      de votre organisation contre d'autres risques courants.
    </p>
  </div>
  {#snippet actions()}
    <Lien
      apparence="bouton"
      href={`/parcours-complet?pageSource=${pageSource}`}
      libelle="Poursuivre le parcours"
      iconeADroite
      icone="arrow-right-circle-line"
    />
    <Bouton
      libelle="Plus tard"
      type="secondaire"
      surClic={() => {
        estOuverte = false;
        surFermeture?.();
      }}
    />
  {/snippet}
</Modale>

<CanonÀConfetti lectureAutomatique={estOuverte} />

<style lang="scss">
  .corps {
    gap: 1.5rem;
  }
</style>
