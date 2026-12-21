import { mount } from 'svelte';

import MaturiteUtilisateur from '@mini-tests/maturite-cyber/resultats-individuels/MaturiteUtilisateur.svelte';

mount(MaturiteUtilisateur, {
  target: document.getElementById('maturite-utilisateur')!,
});
