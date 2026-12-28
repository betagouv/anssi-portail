<script lang="ts">
  import { tick } from 'svelte';

  import Bouton from '@ui/Bouton.svelte';
  import ChampTexte from '@ui/ChampTexte.svelte';

  type Props = {
    aideSaisie?: string;
    id: string;
    libelléBouton: string;
    libelléChamp: string;
    /** Retourne `true` quand l'élément a été ajouté. */
    surAjout: (texte: string) => boolean | void;
  };

  const { aideSaisie, id, libelléBouton, libelléChamp, surAjout }: Props = $props();

  let affiché = $state(false);
  let texte = $state('');
  let conteneur: HTMLDivElement | undefined = $state();

  const redonneLeFocus = async () => {
    await tick();
    conteneur?.querySelector('button')?.focus();
  };

  const ajoute = async () => {
    if (surAjout(texte) === false) return;
    texte = '';
    affiché = false;
    await redonneLeFocus();
  };

  const surTouche = (évènement: KeyboardEvent) => {
    if (évènement.key !== 'Enter') return;
    évènement.preventDefault();
    ajoute();
  };
</script>

<div class={['ajout-en-ligne', { 'alignement-debut': !affiché }]} bind:this={conteneur}>
  {#if affiché}
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div class="saisie" onkeydown={surTouche}>
      <ChampTexte {id} nom={id} libelle={libelléChamp} {aideSaisie} bind:valeur={texte} />
      <Bouton libelle="Ajouter" surClic={ajoute} />
    </div>
  {:else}
    <Bouton type="secondaire" libelle={libelléBouton} icone="add-line" surClic={() => (affiché = true)} />
  {/if}
</div>

<style lang="scss">
  .ajout-en-ligne {
    align-self: stretch;
  }

  .saisie {
    display: flex;
    align-items: flex-end;
    gap: 16px;

    > :global(:first-child) {
      flex: 1;
    }

    @media (max-width: 47.99em) {
      flex-direction: column;
      align-items: stretch;
    }
  }
</style>
