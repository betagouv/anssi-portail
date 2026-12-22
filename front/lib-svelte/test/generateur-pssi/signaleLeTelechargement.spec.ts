import axios from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { signaleLeTéléchargementDeLaPssi } from '../../src/generateur-pssi/evenements/signaleLeTelechargement';

vi.mock('axios');

describe('Le signalement du téléchargement de la PSSI au back', () => {
  beforeEach(() => {
    vi.mocked(axios.post).mockReset().mockResolvedValue({ data: {} });
  });

  it("envoie un POST sans corps sur l'évènement pssi-telecharge", async () => {
    await signaleLeTéléchargementDeLaPssi();

    expect(axios.post).toHaveBeenCalledExactlyOnceWith('/api/evenements/pssi-telechargee');
  });

  it("ignore l'échec de la requête", async () => {
    vi.mocked(axios.post).mockRejectedValue(new Error('Réseau indisponible'));

    await expect(signaleLeTéléchargementDeLaPssi()).resolves.toBeUndefined();
  });
});
