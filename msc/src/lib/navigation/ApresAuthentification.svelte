<script lang="ts">
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  import { onMount } from 'svelte';

  import { espaceConnectéActivé } from '@plateforme/environnement';
  import { profilStore } from '$lib/profils/profil.store';
  import { stockageDeSession } from '$lib/utils/stockageDeSession';

  let redirectionParDéfaut = $state(false);
  const aprèsConnexion = { replace: true, refreshAll: true };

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
          // eslint-disable-next-line svelte/no-navigation-without-resolve -- URL absolue de même origine, déjà résolue.
          void goto(urlPostConnexion, aprèsConnexion);
          return;
        }
      }
    } catch {
      // La redirection par défaut est appliquée.
    }

    redirectionParDéfaut = true;
  });

  $effect(() => {
    if (!redirectionParDéfaut) return;

    const profil = $profilStore;
    if (!profil) return;

    if (espaceConnectéActivé) {
      void goto(resolve('/(connecte)/tableau-de-bord'), aprèsConnexion);
      return;
    }

    const parcours = profil.parcoursSecurisation.parcoursActuel;
    const urlRedirection = (() => {
      switch (parcours) {
        case 'complet':
          return resolve('/(connecte)/parcours-complet');
        case 'allégé':
          return resolve('/(connecte)/modules/1');
        default:
          return resolve('/parcours-securisation');
      }
    })();

    void goto(urlRedirection, aprèsConnexion);
  });
</script>
