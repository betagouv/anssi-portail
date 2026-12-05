import type { EntrepotUtilisateur } from '@metier/entrepotUtilisateur.js';
import { estUnParcours, type MotifChangementParcours, type Parcours } from '@metier/parcours.js';
import type { Suivi } from '@metier/suivi.js';
import type { Utilisateur } from '@metier/utilisateur.js';
import type { BusEvenements } from '@bus/busEvenements.js';

const suiviDepuis = (paramètres: URLSearchParams): Suivi | undefined => {
  const campagne = paramètres.get('campagne') || paramètres.get('mtm_campaign') || paramètres.get('utm_campaign');
  const source = paramètres.get('pageSource');
  if (!campagne && !source) return;

  return { ...(campagne && { campagne }), ...(source && { source }) };
};

export const fabriqueAttributionParcours =
  ({
    entrepotUtilisateur,
    busEvenements,
  }: {
    entrepotUtilisateur: EntrepotUtilisateur;
    busEvenements: BusEvenements;
  }) =>
  (parcours: Parcours) =>
  async (url: URL, utilisateur: Utilisateur) => {
    const parcoursCible = url.searchParams.get('parcoursCible') ?? undefined;
    const parcoursFinal = estUnParcours(parcoursCible) ? parcoursCible : parcours;
    const motif: MotifChangementParcours = url.pathname.startsWith('/mesures')
      ? 'visite-page-mesure'
      : 'visite-page-module';
    await utilisateur.rejoinsParcours(parcoursFinal, busEvenements, motif, suiviDepuis(url.searchParams));
    await entrepotUtilisateur.metsAJour(utilisateur);
  };
