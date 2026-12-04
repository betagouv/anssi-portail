import { createEventsAsync, EventAttributes } from 'ics';

import { RappelAnnuel } from '@metier/outils/rappelAnnuel.js';
import { AdaptateurHorloge } from '@infra/adaptateurHorloge.js';

export const génèreRappelIcs = async (rappel: RappelAnnuel, adaptateurHorloge: AdaptateurHorloge): Promise<string> => {
  const { début, fin } = rappel.créneau(adaptateurHorloge);

  const configurationÉvènement: EventAttributes = {
    start: début,
    end: fin,
    title: rappel.titre,
    description: rappel.description,
    productId: '-//ANSSI//NONSGML MesServicesCyber//FR',
    recurrenceRule: 'FREQ=YEARLY',
    alarms: [
      {
        action: 'display',
        trigger: { hours: 0, minutes: 0, before: true },
        description: rappel.descriptionAlarme,
      },
    ],
  };
  const évènement = await createEventsAsync([configurationÉvènement]);
  // La bibliothèque ics omet les unités nulles, y compris pour un déclenchement au début de l’évènement.
  return (évènement.value as string).replace('\r\nTRIGGER:-PT\r\n', '\r\nTRIGGER:PT0S\r\n');
};
