import { stockageDeSession } from '@utils/stockageDeSession';

export const enregistreMétadonnéesConnexion = ({ pathname, searchParams }: URL) => {
  const campagne = searchParams.get('mtm_campaign') || searchParams.get('utm_campaign');
  try {
    stockageDeSession.setItem('pageSource', pathname);
    if (campagne) stockageDeSession.setItem('campagne', campagne);
  } catch {
    // La navigation reste possible si le navigateur refuse l’écriture en session.
  }
};
