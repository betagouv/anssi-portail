<script lang="ts">
  import Bouton from '@ui/Bouton.svelte';
  import Modale from '@ui/Modale.svelte';

  type Props = {
    estOuverte: boolean;
    surConfirmation: () => void;
  };

  let { estOuverte = $bindable(), surConfirmation }: Props = $props();
</script>

<Modale titre="Réinitialiser le formulaire ?" bind:estOuverte>
  <p>Toutes vos réponses seront effacées de ce navigateur. Cette action est irréversible.</p>
  {#snippet actions()}
    <Bouton libelle="Réinitialiser" surClic={surConfirmation} />
    <Bouton type="secondaire" libelle="Annuler" surClic={() => (estOuverte = false)} />
  {/snippet}
</Modale>
