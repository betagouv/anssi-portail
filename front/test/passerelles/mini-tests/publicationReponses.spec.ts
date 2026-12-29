import axios from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { profilStore } from '@identification/profil.store';
import {
  publieRéponseQuestionnaireExposition,
  publieRéponseQuestionnaireVraiFaux,
  publieRéponseSimulationRéflexesCyber,
  publieRéponseTestHameçonnage,
} from '@passerelles/mini-tests/publicationReponses';

vi.mock('axios');
vi.mock('@identification/profil.store', () => ({ profilStore: { utilisateurEstConnecte: vi.fn() } }));

type Publication = () => Promise<void>;

const publications: Record<string, { clé: string; publie: Publication }> = {
  'vrai-faux': {
    clé: 'idTestRevendication-vrai-faux',
    publie: () =>
      publieRéponseQuestionnaireVraiFaux({
        idCorrélation: 'c1',
        idQuestion: 'q1',
        réponseUtilisateur: true,
        score: '1/6',
      }),
  },
  exposition: {
    clé: 'idTestRevendication-exposition',
    publie: () => publieRéponseQuestionnaireExposition({ typeOrganisation: 'PME', facteursAggravant: [] } as never),
  },
  hameconnage: {
    clé: 'idTestRevendication-hameconnage',
    publie: () =>
      publieRéponseTestHameçonnage({
        idCorrélation: 'c1',
        idMail: 'm1',
        réponse: 'bonne',
        numéroRéponse: 1,
        score: '1/6',
      }),
  },
  'reflexes-cyber': {
    clé: 'idTestRevendication-reflexes-cyber',
    publie: () =>
      publieRéponseSimulationRéflexesCyber({
        idCorrélation: 'c1',
        idScénario: 's1',
        idRôle: 'r1',
        numéroÉvènement: 1,
        réflexe: 'bon',
        score: '1/1',
      }),
  },
};

describe.each(Object.entries(publications))('Publication des réponses du test « %s »', (_type, { clé, publie }) => {
  beforeEach(() => {
    localStorage.clear();
    vi.mocked(profilStore.utilisateurEstConnecte).mockReturnValue(false);
  });

  it("enregistre l'id du résultat pour revendication si l'utilisateur n'est pas connecté", async () => {
    vi.mocked(axios.post).mockResolvedValue({ data: { id: 'r1' } });

    await publie();

    expect(localStorage.getItem(clé)).toBe('r1');
  });

  it("n'enregistre rien si l'utilisateur est connecté", async () => {
    vi.mocked(profilStore.utilisateurEstConnecte).mockReturnValue(true);
    vi.mocked(axios.post).mockResolvedValue({ data: { id: 'r1' } });

    await publie();

    expect(localStorage.getItem(clé)).toBeNull();
  });

  it("n'enregistre rien si la réponse ne contient pas d'id (test non terminé)", async () => {
    vi.mocked(axios.post).mockResolvedValue({ data: 'Created' });

    await publie();

    expect(localStorage.getItem(clé)).toBeNull();
  });
});
