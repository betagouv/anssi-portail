<script lang="ts">
  import { afterNavigate } from '$app/navigation';
  import { page } from '$app/state';

  import AccesCompte from '$lib/authentification/AccesCompte.svelte';

  afterNavigate(() => {
    sessionStorage.removeItem('pagePostConnexion');
    const destination = page.url.searchParams.get('urlRedirection');
    if (!destination) return;

    const url = new URL(destination, page.url.origin);
    if (url.origin !== page.url.origin) return;

    const source = url.searchParams.get('pageSource');
    if (source) sessionStorage.setItem('pageSource', source);
    sessionStorage.setItem('pagePostConnexion', url.href);
  });
</script>

<AccesCompte inscription={false} />
