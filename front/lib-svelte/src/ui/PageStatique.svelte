<script lang="ts">
  import BandeauPage from '@lab-anssi/ui-kit/composants/BandeauPage.svelte';
  import type { Snippet } from 'svelte';

  import { Seo } from '@plateforme/seo';
  import { référence } from '@seo/donneesStructurees';

  const {
    type = 'WebPage',
    titre,
    description = '',
    children,
  }: { type?: 'WebPage' | 'AboutPage'; titre: string; description?: string; children: Snippet } = $props();
</script>

<Seo
  donnéesStructurées={({ url }) => ({
    type,
    filAriane: { feuille: titre },
    entitéPrincipale: type === 'AboutPage' ? référence(url, 'website', '/') : undefined,
  })}
/>
<BandeauPage type="simple" theme="clair" {titre} {description} />
<dsfr-container class="contenu-page-statique"><div class="contenu-section">{@render children()}</div></dsfr-container>

<style lang="scss">
  @use '../../../assets/styles/responsive' as *;

  .contenu-page-statique {
    padding: 24px 0;
  }

  .contenu-section {
    @include a-partir-de(lg) {
      --largeur-max-contenu: 996px;
    }

    :global(p:first-of-type) {
      margin-top: 0;
    }

    :global(h2) {
      font-size: 1.75rem;
      line-height: 2.25rem;
      margin: 32px 0 16px;
    }

    :global(h2:first-of-type) {
      margin-top: 0;
    }
  }
</style>
