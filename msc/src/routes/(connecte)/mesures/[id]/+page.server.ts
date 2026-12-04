import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => ({
  seo: { nom: 'Mesure de sécurité', titre: 'Mesure de sécurité | MesServicesCyber' },
});
