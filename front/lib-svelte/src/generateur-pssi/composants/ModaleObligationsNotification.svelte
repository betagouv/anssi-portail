<script lang="ts">
  import Bouton from '@ui/Bouton.svelte';
  import Modale from '@ui/Modale.svelte';

  import { pisteParDéfaut, pistesParSecteur } from '../referentiels/secteurs';

  type Props = {
    secteurs: string[];
  };

  const { secteurs }: Props = $props();

  let estOuverte = $state(false);

  // Sans secteur, il n'y a rien à afficher : le bouton disparaît et la modale se ferme.
  $effect(() => {
    if (secteurs.length === 0) estOuverte = false;
  });
</script>

{#if secteurs.length > 0}
  <div class="alignement-debut">
    <Bouton
      type="tertiaire"
      taille="sm"
      libelle="Afficher les obligations de notification selon les réglementations cochées à l’étape 1"
      icone="file-text-line"
      surClic={() => (estOuverte = true)}
    />
  </div>
  <Modale titre="Pistes pour vos secteurs" bind:estOuverte>
    <div class="pistes">
      {#each secteurs as secteur (secteur)}
        <p><strong>{secteur}</strong>&nbsp;: {pistesParSecteur[secteur] ?? pisteParDéfaut}</p>
      {/each}
    </div>
  </Modale>
{/if}

<style lang="scss">
  .pistes p {
    margin: 0 0 16px;

    &:last-child {
      margin-bottom: 0;
    }
  }
</style>
