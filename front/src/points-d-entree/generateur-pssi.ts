import { mount } from 'svelte';

import GenerateurPssi from '@generateur-pssi/GenerateurPssi.svelte';

mount(GenerateurPssi, {
  target: document.getElementById('generateur-pssi')!,
});
