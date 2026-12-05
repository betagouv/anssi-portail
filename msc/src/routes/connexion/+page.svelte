<script lang="ts">
  import { afterNavigate, invalidate } from '$app/navigation';
  import { page } from '$app/state';

  import AccesCompte from '$lib/authentification/AccesCompte.svelte';

  import type { PageProps } from './$types';

  let { data }: PageProps = $props();

  afterNavigate(() => {
    if (data.profil) void invalidate('msc:profil-navigation');
    sessionStorage.removeItem('pagePostConnexion');
    const destination = data.destination;
    if (!destination) return;

    const url = new URL(destination, page.url.origin);
    if (url.origin !== page.url.origin) return;

    const source = url.searchParams.get('pageSource');
    if (source) sessionStorage.setItem('pageSource', source);
    sessionStorage.setItem('pagePostConnexion', url.href);
  });
</script>

<AccesCompte inscription={false} parcours={data.parcours} />
