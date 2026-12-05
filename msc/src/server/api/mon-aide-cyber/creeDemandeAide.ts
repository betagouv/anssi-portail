import { encode } from 'html-entities';

import { valideLeCorpsJSON } from '@http/corpsJson.js';

import type { ConfigurationServeur } from '../../configurationServeur.js';
import { schemaRessourceDemandesAide } from './ressourceDemandesAide.schema.js';

export const creeDemandeAide =
  ({ adaptateurMonAideCyber }: ConfigurationServeur) =>
  async (requête: Request) => {
    const validation = await valideLeCorpsJSON(requête, schemaRessourceDemandesAide);
    if ('erreur' in validation) return validation.erreur;
    try {
      const { emailAidant, identifiantAidant, siretAidant, entiteAidee, origine } = validation.données;
      const { email, departement, raisonSociale, siret } = entiteAidee;
      await adaptateurMonAideCyber.creeDemandeAide({
        ...(origine && { origine }),
        aidant: {
          ...(emailAidant && { email: encode(emailAidant) }),
          ...(identifiantAidant && { identifiant: identifiantAidant }),
          ...(siretAidant && { siret: siretAidant }),
        },
        entiteAidee: { email: encode(email), departement, raisonSociale: encode(raisonSociale), siret },
      });
      return new Response('Created', { status: 201 });
    } catch (erreur) {
      return Response.json({ erreur: (erreur as Error).message }, { status: 400 });
    }
  };
