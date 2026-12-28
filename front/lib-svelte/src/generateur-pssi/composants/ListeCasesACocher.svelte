<script lang="ts">
  import Bouton from '@ui/Bouton.svelte';
  import CaseACocher from '@ui/CaseACocher.svelte';

  import { EtatPssi } from '../etat/etatPssi.svelte';
  import type { ÉlémentCochable } from '../etat/etatPssi.types';
  import AjoutEnLigne from './AjoutEnLigne.svelte';

  type Props = {
    aide?: string;
    aideSaisie?: string;
    éléments: ÉlémentCochable[];
    id: string;
    légende: string;
    libelléAjout: string;
    libelléNouveau: string;
    taille?: 'sm' | 'md';
  };

  let { aide, aideSaisie, éléments = $bindable(), id, légende, libelléAjout, libelléNouveau, taille }: Props = $props();
</script>

<div class="liste-cases-a-cocher">
  <fieldset>
    <legend>
      {légende}
      {#if aide}<span class="aide">{aide}</span>{/if}
    </legend>
    {#each éléments as élément, index (index)}
      <div class="élément">
        <CaseACocher id={`${id}-${index}`} libellé={élément.texte} {taille} bind:coché={élément.coché} />
        {#if élément.personnalisé}
          <Bouton
            type="tertiaire"
            taille="sm"
            libelle="Supprimer"
            titre={`Supprimer\u00a0: ${élément.texte}`}
            icone="delete-bin-line"
            surClic={() => EtatPssi.retireÉlément(éléments, index)}
          />
        {/if}
      </div>
    {/each}
  </fieldset>
  <AjoutEnLigne
    id={`${id}-nouveau`}
    libelléBouton={libelléAjout}
    libelléChamp={libelléNouveau}
    {aideSaisie}
    surAjout={(texte) => EtatPssi.ajouteÉlément(éléments, texte)}
  />
</div>

<style lang="scss">
  .liste-cases-a-cocher {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  fieldset {
    border: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  legend {
    color: var(--text-label-grey);
    padding: 0;
    margin-bottom: 8px;
    float: left;
    width: 100%;

    + :global(*) {
      clear: both;
    }
  }

  .aide {
    display: block;
    font-size: 0.75rem;
    line-height: 1.25rem;
    color: var(--text-mention-grey);
  }

  .élément {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 16px;

    > :global(:first-child) {
      flex: 1;
    }
  }
</style>
