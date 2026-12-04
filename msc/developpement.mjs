import { createServer } from 'vite';

export const créeRendu = async (serveur) => {
  const vite = await createServer({
    root: import.meta.dirname,
    configLoader: 'native',
    server: { middlewareMode: true, ws: { server: serveur } },
  });
  serveur.once('close', () => void vite.close());
  return (req, res, next) => {
    // Vite peut encore répondre avec un module ou un style pendant la maintenance.
    // Le hook Kit applique le statut du portail après le rendu de la page.
    if (res.statusCode === 503) res.statusCode = 200;
    vite.middlewares(req, res, next);
  };
};
