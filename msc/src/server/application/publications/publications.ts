import type { AvisUtilisateur, RetourExperience } from '@metier/messagerieInstantanee.js';
import { AvisUtilisateurDonne } from '@bus/evenements/avisUtilisateurDonne.js';
import { RetourExperienceDonne } from '@bus/evenements/retourExperienceDonne.js';

import type { ConfigurationServeur } from '../../configurationServeur.js';

export const publications = ({ adaptateurEmail, busEvenements, messagerieInstantanee }: ConfigurationServeur) => ({
  abonnementInfolettre: (email: string) => adaptateurEmail.inscrisAInfolettre(email),
  avisUtilisateur: async (avis: AvisUtilisateur) => {
    await messagerieInstantanee.notifieUnAvisUtilisateur(avis);
    const { niveauDeSatisfaction, emailDeContact } = avis;
    await busEvenements.publie(new AvisUtilisateurDonne({ niveauDeSatisfaction, emailDeContact }));
  },
  retourExpérience: async (retour: RetourExperience) => {
    await messagerieInstantanee.notifieUnRetourExperience(retour);
    const { raison, emailDeContact } = retour;
    await busEvenements.publie(new RetourExperienceDonne({ raison, emailDeContact }));
  },
});
