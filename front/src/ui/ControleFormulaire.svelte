<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    libelle: string;
    sousTitre?: string;
    requis?: boolean;
    // Pour plusieurs champs (ex. boutons radio) : un label ne peut nommer qu'un seul champ,
    // on regroupe alors les champs sous le libellé sans changer l'affichage.
    groupe?: boolean;
    children?: Snippet;
  }

  let { libelle, sousTitre = '', requis = false, groupe = false, children }: Props = $props();
  const idLibelle = $props.id();
</script>

<svelte:element
  this={groupe ? 'div' : 'label'}
  class="controle-formulaire"
  role={groupe ? 'group' : undefined}
  aria-labelledby={groupe ? idLibelle : undefined}
>
  <span id={idLibelle} class={{ requis }}>{libelle}</span>
  {#if sousTitre}<span class="sousTitre">{sousTitre}</span>{/if}
  <span class="contenu">
    {@render children?.()}
  </span>
</svelte:element>

<style lang="scss">
  .controle-formulaire {
    margin-bottom: 32px;
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-weight: normal;

    .contenu {
      margin-top: 4px;
    }

    .sousTitre {
      color: var(--texte-clair);
      font-size: 0.75rem;
      line-height: 1.25rem;
    }

    .requis:before {
      content: '*';
      color: var(--text-default-error);
      margin-right: 4px;
      font-size: 1rem;
    }
  }
</style>
