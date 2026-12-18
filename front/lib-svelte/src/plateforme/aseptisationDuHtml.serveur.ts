import * as entities from 'entities';
import DOMPurify from 'isomorphic-dompurify';

import { configurationHtml } from './configurationHtml';

export const aseptiseHtml = (html: string) => DOMPurify.sanitize(html, configurationHtml);

export function decodeEntiteHtml(entrée: string) {
  return entities.decodeHTML(entrée);
}

export const texteSansHtml = (html: string) => DOMPurify.sanitize(html, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] });
