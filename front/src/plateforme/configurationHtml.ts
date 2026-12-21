export const configurationHtml = {
  ALLOWED_TAGS: ['a', 'b', 'br', 'em', 'h2', 'h3', 'h4', 'h5', 'i', 'li', 'ol', 'p', 'strong', 'sup', 'u', 'ul'],
  ADD_ATTR: (nomAttribut: string, nomElement: string) => nomElement === 'a' && ['target', 'rel'].includes(nomAttribut),
};
