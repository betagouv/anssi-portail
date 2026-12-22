import { AdaptateurHachage } from '@infra/adaptateurHachage.js';
import { AdaptateurHorloge } from '@infra/adaptateurHorloge.js';
import { AdaptateurJournal } from '@infra/adaptateurJournal.js';

import { PssiTéléchargée } from './evenements/pssiTelechargee.js';

export const consignePssiTéléchargée = ({
  adaptateurJournal,
  adaptateurHorloge,
  adaptateurHachage,
}: {
  adaptateurJournal: AdaptateurJournal;
  adaptateurHorloge: AdaptateurHorloge;
  adaptateurHachage: AdaptateurHachage;
}) => {
  return async function (évènement: PssiTéléchargée) {
    await adaptateurJournal.consigneEvenement({
      donnees: {
        idUtilisateur: adaptateurHachage.hache(évènement.email),
        parcours: évènement.parcours,
      },
      type: 'PSSI_TÉLÉCHARGÉE',
      date: adaptateurHorloge.maintenant(),
    });
  };
};
