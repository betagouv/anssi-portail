import axios from 'axios';

export const signaleLeTéléchargementDeLaPssi = async (): Promise<void> => {
  try {
    await axios.post('/api/evenements/pssi-telechargee');
  } catch {
    // La mesure d'usage est facultative : on n'affiche rien.
  }
};
