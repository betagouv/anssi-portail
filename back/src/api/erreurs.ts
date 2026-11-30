import { Response } from 'express';

import { HttpStatusCode } from '@anssi-portail/axios';

import { Erreur } from '../erreur.js';
import { FournisseurChemin } from './fournisseurChemin.js';

export class ErreurTraverséeDeChemin extends Erreur {
  constructor(message: string) {
    super(message);
  }
}

export const erreurPageNonTrouvée = (reponse: Response, fournisseurChemin: FournisseurChemin) =>
  reponse
    .status(HttpStatusCode.NotFound)
    .set('Content-Type', 'text/html')
    .envoieFichierEnrichi(fournisseurChemin.jekyll.page404());

export const erreurAuthentificationTropFaible = (reponse: Response, fournisseurChemin: FournisseurChemin) =>
  reponse
    .status(HttpStatusCode.Forbidden)
    .set('Content-Type', 'text/html')
    .envoieFichierEnrichi(fournisseurChemin.jekyll.page403());

export const erreurPageInterdite = (reponse: Response) =>
  reponse.status(HttpStatusCode.Forbidden).json({ erreur: 'Accès refusé' });
