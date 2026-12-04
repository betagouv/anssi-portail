<script lang="ts">
  import { DsfrCard, DsfrContainer } from '@lab-anssi/ui-kit';
  import type { PropriétésFilAriane } from '$msc/ui/filAriane';
  import Heros from '$msc/ui/Heros.svelte';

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
        href={`/conseils-cyber/${résumé.slug}`}
        markup="h3"
        title={résumé.titre}
        size="sm"
      />
    {/each}
  </div>
</DsfrContainer>

<style lang="scss">
  @use '../../../../../front/assets/styles/responsive' as *;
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
