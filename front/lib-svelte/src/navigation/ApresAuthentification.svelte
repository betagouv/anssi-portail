<script lang="ts">
  import { onMount } from 'svelte';

  import { profilStore } from '@identification/profil.store';
  import { stockageDeSession } from '@utils/stockageDeSession';

  let redirectionParDéfaut = $state(false);

  onMount(() => {
    const pagePostConnexion = stockageDeSession.getItem('pagePostConnexion');
    stockageDeSession.supprimeItem('pagePostConnexion');

    try {
      if (pagePostConnexion) {
        const urlPostConnexion = new URL(pagePostConnexion, window.location.origin);
        if (urlPostConnexion.origin === window.location.origin) {
          const pageSource = stockageDeSession.getItem('pageSource');
          if (!urlPostConnexion.searchParams.get('pageSource') && pageSource) {
            urlPostConnexion.searchParams.set('pageSource', pageSource);
          }
          const campagne = stockageDeSession.getItem('campagne');
          if (campagne) {
            urlPostConnexion.searchParams.set('campagne', campagne);
          }
          window.location.href = urlPostConnexion.href;
          return;
        }
      }
    } catch {
      // La redirection par défaut est appliquée.
    }

    redirectionParDéfaut = true;
  });

  $effect(() => {
    if (redirectionParDéfaut && $profilStore) {
      window.location.href = '/tableau-de-bord';
    }
  });
</script>
