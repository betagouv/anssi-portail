import { Response } from 'express';

import { HttpStatusCode } from '@anssi-portail/axios';

export const erreurPageNonTrouvée = (reponse: Response) => reponse.status(HttpStatusCode.NotFound).envoiePage('/404');

export const erreurAuthentificationTropFaible = (reponse: Response) =>
  reponse.status(HttpStatusCode.Forbidden).envoiePage('/403');

export const erreurRenduPage = (reponse: Response) => {
  if (reponse.statusCode < 400) return reponse.status(HttpStatusCode.InternalServerError).envoiePage('/500');

  reponse.type('html').send(`<!doctype html>
<html lang="fr">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Page indisponible | MesServicesCyber</title>
  </head>
  <body>
    <main>
      <h1>Une erreur est survenue</h1>
      <p>Le service est temporairement indisponible. Veuillez réessayer dans quelques instants.</p>
      <a href="">Réessayer</a>
    </main>
  </body>
</html>`);
};
