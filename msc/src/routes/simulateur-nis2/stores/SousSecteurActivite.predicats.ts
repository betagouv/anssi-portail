import type { SecteurActivite } from '$lib/nis2-simulateur/metier/SecteurActivite.definitions';
import type {
  SousSecteurActivite,
  SousSecteurAutre,
} from '$lib/nis2-simulateur/metier/SousSecteurActivite.definitions';

export const estSousSecteurListe = (sousSecteur?: SousSecteurActivite | SecteurActivite) =>
  !sousSecteur?.startsWith('autre');

export const estSousSecteurAutre = (sousSecteur?: SousSecteurActivite): sousSecteur is SousSecteurAutre =>
  !!sousSecteur?.startsWith('autre');
