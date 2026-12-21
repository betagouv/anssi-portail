import DOMPurify from 'dompurify';

import { configurationHtml } from './configurationHtml';

export const aseptiseHtml = (html: string) => DOMPurify.sanitize(html, configurationHtml);

export function decodeEntiteHtml(inputStr: string) {
  const textarea = document.createElement('textarea');
  textarea.innerHTML = inputStr;
  return textarea.value;
}

export const texteSansHtml = (html: string) => DOMPurify.sanitize(html, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] });
