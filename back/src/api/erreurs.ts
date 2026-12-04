import { Response } from 'express';

import { HttpStatusCode } from '@anssi-portail/axios';

import { Erreur } from '../erreur.js';

export class ErreurTraverséeDeChemin extends Erreur {
  constructor(message: string) {
    super(message);
  }
}

export const erreurPageInterdite = (reponse: Response) =>
  reponse.status(HttpStatusCode.Forbidden).json({ erreur: 'Accès refusé' });
