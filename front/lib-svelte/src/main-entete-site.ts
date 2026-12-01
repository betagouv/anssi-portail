import { hydrate } from 'svelte';

import EnteteSite from '@ui/EnteteSite.svelte';

const donnees = document.getElementById('donnees-entete-site')!.textContent;
if (!donnees) throw new Error('Impossible de trouver les données de l’entête');

const { sansNavigation } = JSON.parse(donnees) as {
  sansNavigation: boolean;
};

hydrate(EnteteSite, {
  target: document.getElementById('entete-site')!,
  props: { sansNavigation },
});
