import { financementCyberPME, guideDevsecops, guideZeroTrust } from '../tests/api/objetsPretsALEmploi.js';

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

export const donneesTestsAccessibilite = {
  guides: [guideZeroTrust(), guideDevsecops()],
  financements: [financementCyberPME],
  articles: [articleConseilCyber],
};
