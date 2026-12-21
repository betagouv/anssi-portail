import type { Profil } from '@identification/profil.store';

import type { DonnéesPssi } from '../etat/etatPssi.types';
import { secteurNis2ParCodeSecteur } from './correspondanceSecteurs';

export type ChampPréRempli = 'nom' | 'secteurs';

type InformationsOrganisation = Pick<Profil, 'nomOrganisation' | 'codeSecteur'>;

/**
 * Reprend dans les données du formulaire les informations de l'organisation du profil. Une saisie existante n'est
 * jamais écrasée : seuls les champs encore vides sont remplis. Renvoie les champs effectivement préremplis.
 */
export const préremplisDepuisProfil = (
  données: DonnéesPssi,
  profil: InformationsOrganisation | undefined
): ChampPréRempli[] => {
  const champsPréRemplis: ChampPréRempli[] = [];
  if (!profil) return champsPréRemplis;

  const nom = profil.nomOrganisation?.trim();
  if (nom && !données.organisation.nom.trim()) {
    données.organisation.nom = nom;
    champsPréRemplis.push('nom');
  }

  const secteur = profil.codeSecteur ? secteurNis2ParCodeSecteur[profil.codeSecteur] : undefined;
  if (secteur && données.organisation.secteurs.length === 0) {
    données.organisation.secteurs = [secteur];
    champsPréRemplis.push('secteurs');
  }

  return champsPréRemplis;
};
