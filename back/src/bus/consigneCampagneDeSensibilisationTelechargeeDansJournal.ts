import { AdaptateurHachage } from '@infra/adaptateurHachage.js';
import { AdaptateurHorloge } from '@infra/adaptateurHorloge.js';
import { AdaptateurJournal } from '@infra/adaptateurJournal.js';

import { CampagneDeSensibilisationTéléchargée } from './evenements/campagneDeSensibilisationTelechargee.js';

export const consigneCampagneDeSensibilisationTéléchargéeDansJournal = ({
  adaptateurJournal,
  adaptateurHorloge,
  adaptateurHachage,
}: {
  adaptateurJournal: AdaptateurJournal;
  adaptateurHorloge: AdaptateurHorloge;
  adaptateurHachage: AdaptateurHachage;
}) => {
  return async function (évènement: CampagneDeSensibilisationTéléchargée) {
    await adaptateurJournal.consigneEvenement({
      donnees: {
        idUtilisateur: adaptateurHachage.hache(évènement.email),
        avecLogo: évènement.avecLogo,
        parcours: évènement.parcours,
      },
      type: 'CAMPAGNE_DE_SENSIBILISATION_TÉLÉCHARGÉE',
      date: adaptateurHorloge.maintenant(),
    });
  };
};
