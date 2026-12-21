import { Request, Response, Router } from 'express';

import { corpsVide, valideCorpsRequete } from './zod.js';

export const ressourceFichierTexte = (chemin: string) => {
  const routeur = Router();
  routeur.get('', valideCorpsRequete(corpsVide), (_requete: Request, reponse: Response) => {
    reponse.type('text/plain');
    reponse.sendFile(chemin);
  });
  return routeur;
};
