<script module lang="ts">
  import type { Snippet } from 'svelte';

  export type TypeAlerte = 'neutre' | 'succès' | 'erreur' | 'information' | 'attention';

  export type Props = {
    type?: TypeAlerte;
    estRejetable?: boolean;
    baliseTitre?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  } &
    // Voir les conditions d'affichage de titre et description du DSFR :
    // https://www.systeme-de-design.gouv.fr/version-courante/fr/composants/alerte/design-de-l-alerte
    (
      | {
          taille: 'md';
          titre: string;
          children?: Snippet;
        }
      | {
          taille: 'sm';
          titre?: string;
          children: Snippet;
        }
    );
</script>

<script lang="ts">
  import DsfrAlert from '@lab-anssi/ui-kit/dsfr/DsfrAlert.svelte';

  let { type = 'neutre', estRejetable = false, baliseTitre = 'h3', titre, taille, children }: Props = $props();

  const typeDsfr = $derived(
    (
      {
        neutre: 'default',
        succès: 'success',
        erreur: 'error',
        information: 'info',
        attention: 'warning',
      } satisfies { [k in TypeAlerte]: 'default' | 'success' | 'error' | 'info' | 'warning' }
    )[type]
  );
</script>

<DsfrAlert
  type={typeDsfr}
  size={taille}
  title={titre}
  titleTag={baliseTitre}
  hasTitle={!!titre}
  hasDescription={!!children}
  dismissible={estRejetable}
  buttonCloseLabel={estRejetable ? 'Fermer cette alerte' : undefined}
>
  <!-- svelte-ignore svelte_fragment_deprecated (Le kit UI expose encore ce slot nommé.) -->
  <svelte:fragment slot="description">
    {#if children}
      <p>{@render children()}</p>
    {/if}
  </svelte:fragment>
</DsfrAlert>

<style>
  p {
    margin: var(--text-spacing);
    font-size: 1rem;
    line-height: 1.5rem;
  }
</style>
