import { prépareRequêteKit } from './requeteKit.mjs';

export const créeRendu = async () => {
  const { handler } = await import('./dist/site/handler.js');
  return (req, res, next) => handler(prépareRequêteKit(req), res, next);
};
