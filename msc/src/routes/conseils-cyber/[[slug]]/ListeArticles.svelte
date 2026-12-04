<script lang="ts">
  import { DsfrCard, DsfrContainer } from '@lab-anssi/ui-kit';
  import { resolve } from '$app/paths';

  import type { PropriétésFilAriane } from '$lib/ui/filAriane';
  import Heros from '$lib/ui/Heros.svelte';

  import type { RésuméArticle } from '../../../../../back/src/metier/blog/resumeArticle.js';

  const { résumés }: { résumés: RésuméArticle[] } = $props();
  const propriétésFilAriane: PropriétésFilAriane = { feuille: 'Conseils cyber' };
</script>

<Heros
  description="Tous nos conseils pour renforcer la cybersécurité de votre organisation."
  format="banniere"
  {propriétésFilAriane}
  theme="clair"
  titre="Conseils cyber"
/>
<DsfrContainer>
  <div class="grille">
    {#each résumés as résumé (résumé.slug)}
      <DsfrCard
        actionMarkup="a"
        enlarge
        href={resolve('/conseils-cyber/[[slug]]', { slug: résumé.slug })}
        markup="h2"
        title={résumé.titre}
        size="sm"
      />
    {/each}
  </div>
</DsfrContainer>

<style lang="scss">
  @use '../../../styles/responsive' as *;
  .grille {
    display: grid;
    grid-template-columns: 1fr;
    gap: 1rem;
    padding-top: 4rem;
    padding-bottom: 4.5rem;

    @include a-partir-de(md) {
      grid-template-columns: repeat(2, 1fr);
    }

    @include a-partir-de(lg) {
      grid-template-columns: repeat(3, 1fr);
    }

    @include a-partir-de(xl) {
      grid-template-columns: repeat(4, 1fr);
    }
  }
</style>
