import { calculeCodeSecteurContact } from '@anssi-portail/contacts-sectoriels';

import type { ProfilNavigation } from '$lib/profils/profil';

export const creeLienContactsUtiles = (profil: Pick<ProfilNavigation, 'codeActivite' | 'codeRegion'> | undefined) => {
  if (profil) {
    const codeSecteurContact = calculeCodeSecteurContact(profil.codeActivite);
    const parametres = new URLSearchParams();
    if (profil?.codeRegion) parametres.set('region', profil?.codeRegion);
    if (codeSecteurContact) parametres.set('secteur', codeSecteurContact);
    return `/contacts/#?${parametres.toString()}`;
  } else {
    return '/contacts';
  }
};
