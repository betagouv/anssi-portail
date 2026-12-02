import { derived, writable } from 'svelte/store';
import { v7 as uuidv7 } from 'uuid';

import type { MailHameçonnage } from './hameconnage';

export const idCorrélation = uuidv7();
export const mailOuvert = writable<MailHameçonnage | undefined>();
export const scoreFinalAffiché = writable(false);
export const nAPasEncoreRépondu = writable(true);
export const tousLesMails = writable<MailHameçonnage[]>([
  {
    id: 'ENEDIS',
    expediteur: {
      nom: 'Enedis - Service Exploitation',
      mail: 'intervention@enedis-exploitation-pro.com',
    },
    destinataire: 'maintenance@votreentreprise.fr',
    objet: 'Anomalie critique détectée sur votre compteur professionnel — Intervention à programmer sous 24h',
    heuresMinutesRéception: '16:40',
    type: 'Hameçonnage',
    logo: {
      couleurFond: 'fond-macaron-rose',
      couleurTexte: 'pink-macaron-sun-406',
      acronyme: 'E',
    },
  },
  {
    id: 'PROCONNECT',
    expediteur: {
      nom: 'ProConnect',
      mail: 'notifications@proconnect.gouv.fr',
    },
    destinataire: 'vous@votreorganisation.fr',
    objet: 'Nouvelle connexion détectée avec ProConnect',
    heuresMinutesRéception: '14:02',
    type: 'Légitime',
    logo: {
      couleurFond: 'fond-beige-gris-galet',
      couleurTexte: 'beige-gris-galet-sun-407',
      acronyme: 'PC',
    },
  },
  {
    id: 'INPI',
    expediteur: {
      nom: "INPI - Guichet unique des formalités d'entreprises",
      mail: 'noreply@inpi.fr',
    },
    destinataire: 'contact@votreentreprise.fr',
    objet: 'Votre formalité a été transmise aux organismes destinataires',
    heuresMinutesRéception: '12:10',
    type: 'Légitime',
    logo: {
      couleurFond: 'fond-bleu-cumulus',
      couleurTexte: 'blue-cumulus-sun-368',
      acronyme: 'I',
    },
  },
  {
    id: 'CPF',
    expediteur: {
      nom: 'Mon Compte Formation',
      mail: 'cpf-droits@moncompteformation-securite.net',
    },
    destinataire: 'vous@votreadresse.fr',
    objet: 'Vos droits CPF vont expirer – Sécurisez-les avant le 30/09',
    heuresMinutesRéception: '10:50',
    type: 'Hameçonnage',
    logo: {
      couleurFond: 'fond-bleu-ecume',
      couleurTexte: 'blue-ecume-sun-247',
      acronyme: 'CF',
    },
  },
  {
    id: 'LAPOSTE',
    expediteur: {
      nom: 'La Poste - Colissimo',
      mail: 'noreply@notif-colissimo-laposte.info',
    },
    destinataire: 'vous@votreadresse.fr',
    objet: 'Votre colis arrive !',
    heuresMinutesRéception: '10:05',
    type: 'Légitime',
    logo: {
      couleurFond: 'fond-moutarde',
      couleurTexte: 'yellow-moutarde-sun-348',
      acronyme: 'LP',
    },
  },
  {
    id: 'AMENDESGOUV',
    expediteur: {
      nom: 'amendes.gouv.fr - Trésor Public',
      mail: 'recouvrement@amendes-gouv-huissier.com',
    },
    destinataire: 'vous@votreadresse.fr',
    objet: 'Avis de contravention n°AM-664821 - À retourner sous 5 jours',
    heuresMinutesRéception: '09:15',
    type: 'Hameçonnage',
    logo: {
      couleurFond: 'fond-vert-bourgeon',
      couleurTexte: 'green-bourgeon-sun-425',
      acronyme: 'A',
    },
  },
  {
    id: 'ORANGE',
    expediteur: {
      nom: 'Orange - Service Mobile',
      mail: 'portabilite@orange-mobile-service.com',
    },
    destinataire: 'vous@votreadresse.fr',
    objet: 'Une demande de portabilité de votre numéro a été initiée',
    heuresMinutesRéception: '09:14',
    type: 'Hameçonnage',
    logo: {
      couleurFond: 'fond-rose-tuile',
      couleurTexte: 'pink-tuile-sun-425',
      acronyme: 'O',
    },
  },
  {
    id: 'BANQUEPOSTALE',
    expediteur: {
      nom: 'La Banque Postale',
      mail: 'notifications@voscomptesenligne.labanquepostale.fr',
    },
    destinataire: 'vous@votreadresse.fr',
    objet: 'Votre relevé de compte de septembre est disponible',
    heuresMinutesRéception: '08:30',
    type: 'Légitime',
    logo: {
      couleurFond: 'fond-vert-archipel',
      couleurTexte: 'green-archipel-sun-391',
      acronyme: 'BP',
    },
  },
  {
    id: 'ANSSI',
    expediteur: {
      nom: 'ANSSI - CERT-FR',
      mail: 'alerte-cert@anssi-gouv-fr.net',
    },
    destinataire: 'rssi@votreentreprise.fr',
    objet: "[URGENT] Vulnérabilité critique détectée sur votre système d'information - Correctif à appliquer sous 24h",
    heuresMinutesRéception: '08:12',
    type: 'Hameçonnage',
    logo: {
      couleurFond: 'fond-violet-glycine',
      couleurTexte: 'purple-glycine-sun-319',
      acronyme: 'A',
    },
  },
]);
export const réponses = derived(tousLesMails, ($tousLesMails) =>
  $tousLesMails.map((mail) => mail.réponseUtilisateur === 'bonne')
);
export const nombreDeQuestions = derived(réponses, ($réponses) => $réponses.length);
export const nombreDeBonnesRéponses = derived(réponses, ($réponses) => $réponses.filter(Boolean).length);
