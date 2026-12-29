import { Router } from 'express';

import type { SlugPage } from '@infra/enrichissement/adaptateurRenduPage.js';

import { filetRouteAsynchrone } from './middlewares/middleware.js';
import { corpsVide, valideCorpsRequete } from './zod.js';

export const rendLaPage = (slugPage: SlugPage) =>
  filetRouteAsynchrone(async (requête, réponse) => {
    const slug = requête.params.slug;
    await réponse.envoiePage(slugPage, typeof slug === 'string' ? { slug } : undefined);
  });

export const ressourcePages = (slugPage: SlugPage) =>
  Router({ mergeParams: true }).get('/', valideCorpsRequete(corpsVide), rendLaPage(slugPage));
