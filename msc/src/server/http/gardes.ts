import { réponseTexte } from '#server/http/reponsesHttp';

import type { ContexteMSC } from '@anssi-portail/msc/contexte';

export const exigeAuthentification = (locals: ContexteMSC) => {
  if (!locals.sessionAuthentifiée()) return réponseTexte('Unauthorized', { status: 401 });
};
