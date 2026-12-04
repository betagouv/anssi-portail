import { réponseJson, réponseTexte } from '#server/reponsesHttp';

export const ressourceJson = (contenu: unknown) =>
  contenu === undefined ? réponseTexte('Not Found', { status: 404 }) : réponseJson(contenu);
