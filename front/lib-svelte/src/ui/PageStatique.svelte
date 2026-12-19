<script lang="ts">
  import { BandeauPage } from '@lab-anssi/ui-kit';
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
