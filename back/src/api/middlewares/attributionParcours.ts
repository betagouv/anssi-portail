import { Request } from 'express';

import { EntrepotUtilisateur } from '@metier/entrepotUtilisateur.js';
import { estUnParcours, MotifChangementParcours, Parcours } from '@metier/parcours.js';
import { Suivi } from '@metier/suivi.js';
import { Utilisateur } from '@metier/utilisateur.js';
import { BusEvenements } from '@bus/busEvenements.js';

import { GestionnaireRequêtesComplémentaires } from './middleware.js';

const construitLeSuiviDepuisLaRequête = (requête: Request): Suivi | undefined => {
  const campagne = (requête.query.campagne || requête.query.mtm_campaign || requête.query.utm_campaign) as
    | string
    | undefined;
  const source = requête.query.pageSource as string | undefined;
  if (!campagne && !source) return undefined;

  return {
    ...(campagne && { campagne }),
    ...(source && { source }),
  };
};

export const fabriqueAttributionParcours =
  ({
    entrepotUtilisateur,
    busEvenements,
  }: {
    entrepotUtilisateur: EntrepotUtilisateur;
    busEvenements: BusEvenements;
  }): GestionnaireRequêtesComplémentaires['attributionParcours'] =>
  (parcours: Parcours) =>
  async (requête, _réponse, suite) => {
    const parcoursCible = requête.query.parcoursCible as string | undefined;
    const parcoursFinal = estUnParcours(parcoursCible) ? parcoursCible : parcours;

    const motif: MotifChangementParcours = requête.originalUrl.startsWith('/mesures')
      ? 'visite-page-mesure'
      : 'visite-page-module';

    const utilisateur = requête.utilisateur as Utilisateur;

    await utilisateur.rejoinsParcours(parcoursFinal, busEvenements, motif, construitLeSuiviDepuisLaRequête(requête));
    await entrepotUtilisateur.metsAJour(utilisateur);
    suite();
  };
