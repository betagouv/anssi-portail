import { encode } from 'html-entities';

import type { ConfigurationServeur } from '../../configurationServeur.js';
import type { DemandeDiagnostic } from './demandeAide.js';

export const creeDemandeAide =
  ({ adaptateurMonAideCyber }: ConfigurationServeur) =>
  async (demande: DemandeDiagnostic) => {
    const { emailAidant, identifiantAidant, siretAidant, entiteAidee, origine } = demande;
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
  };
