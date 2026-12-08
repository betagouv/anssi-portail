import {
  financementCyberPME,
  guideDevsecops,
  guideZeroTrust,
  hectorDurant,
  jeanneDupont,
} from '../tests/api/objetsPretsALEmploi.js';
import { modulesDuParcours } from './donneesParcours.js';

const articleConseilCyber = {
  id: 'article-1',
  slug: 'proteger-sa-messagerie',
  titre: 'Protéger sa messagerie',
  description: 'Les bons réflexes pour sécuriser sa messagerie professionnelle.',
  contenu:
    '<h2 id="activer-la-double-authentification">Activer la double authentification</h2><p>Un mot de passe seul ne suffit pas toujours à protéger un compte.</p>',
  tableDesMatières: [
    { profondeur: 2, texte: 'Activer la double authentification', id: 'activer-la-double-authentification' },
  ],
  dateDePublication: new Date('2026-01-15'),
};

// En production, le kit relais vient de Crisp ; le faux entrepôt en mémoire le renvoie vide.
const kitRelais = {
  titre: 'Le kit relais',
  description: 'Tout ce qu’il faut pour faire connaître MesServicesCyber autour de vous.',
  contenu:
    '<h2 id="presenter-messervicescyber">Présenter MesServicesCyber</h2><p>Des supports prêts à l’emploi pour vos présentations.</p>',
  tableDesMatières: [{ profondeur: 2, texte: 'Présenter MesServicesCyber', id: 'presenter-messervicescyber' }],
};

export const donneesTestsAccessibilite = {
  guides: [guideZeroTrust(), guideDevsecops()],
  financements: [financementCyberPME],
  articles: [articleConseilCyber],
  kitRelais,
  // A le rôle de gestion des guides, pour accéder à toutes les pages connectées.
  utilisateurConnecte: jeanneDupont,
  // Ajoute des favoris pendant son scénario : un utilisateur à part ne change pas les autres pages testées.
  utilisateurAvecFavoris: hectorDurant,
  modulesDuParcours,
};
