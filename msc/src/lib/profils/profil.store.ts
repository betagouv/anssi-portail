import { getContext } from 'svelte';
import { readable, type Readable } from 'svelte/store';

import type { ProfilNavigation } from './profil';

const profilAnonyme = readable(undefined);

export const utiliseProfil = () => getContext<Readable<ProfilNavigation | undefined>>('profilMSC') ?? profilAnonyme;
