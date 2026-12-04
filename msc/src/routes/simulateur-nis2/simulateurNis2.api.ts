import axios from '@anssi-portail/axios';

import type { EtatQuestionnaire } from '$lib/nis2-simulateur/metier/EtatQuestionnaire';

export const envoyerReponses = async (reponses: EtatQuestionnaire) => {
  await axios.post('/api/simulateur-nis2', reponses);
};
