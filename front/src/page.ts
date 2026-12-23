import type { DéclarationPage } from './contratRendu';

export type Page = DéclarationPage & {
  /** Import dynamique du composant Svelte de la page. */
  composant: () => Promise<{ default: unknown }>;
  /** Identifiant HTML du conteneur du composant. */
  id?: string;
  /** Titre de la page sans le suffixe du site. */
  titre?: string;
  /** Description utilisée dans les métadonnées. */
  description?: string;
  /** Image de partage sur les réseaux sociaux. */
  image?: string;
  /** Variante du layout par défaut. */
  layout?: 'sans-menu';
};
