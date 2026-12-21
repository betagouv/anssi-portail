import axios from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  enregistreIdResultatTestPourRevendication,
  verifieResultatTestARevendiquer,
} from '@mini-tests/maturite-cyber/resultats/resultatTest';

vi.mock('axios');

describe('Revendication des résultats de tests enregistrés', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.mocked(axios.put).mockReset().mockResolvedValue({ data: {} });
  });

  it("ne fait aucun appel s'il n'y a rien à revendiquer", async () => {
    await verifieResultatTestARevendiquer();

    expect(axios.put).not.toHaveBeenCalled();
  });

  it('revendique chaque test enregistré sur la ressource de son type, puis efface la clé', async () => {
    enregistreIdResultatTestPourRevendication('r-maturite', 'test-maturité');
    enregistreIdResultatTestPourRevendication('r-vf', 'vrai-faux');

    await verifieResultatTestARevendiquer();

    expect(axios.put).toHaveBeenCalledTimes(2);
    expect(axios.put).toHaveBeenCalledWith('/api/mini-tests/test-maturité/resultats/r-maturite', {});
    expect(axios.put).toHaveBeenCalledWith('/api/mini-tests/vrai-faux/resultats/r-vf', {});
    expect(localStorage.getItem('idTestMaturite')).toBeNull();
    expect(localStorage.getItem('idTestRevendication-vrai-faux')).toBeNull();
  });

  it("revendique un id de test de maturité stocké avec l'ancienne clé", async () => {
    localStorage.setItem('idTestMaturite', 'ancien');

    await verifieResultatTestARevendiquer();

    expect(axios.put).toHaveBeenCalledWith('/api/mini-tests/test-maturité/resultats/ancien', {});
  });

  it("n'empêche pas la revendication des autres tests si l'un échoue, et conserve sa clé", async () => {
    enregistreIdResultatTestPourRevendication('r-exposition', 'exposition');
    enregistreIdResultatTestPourRevendication('r-hameconnage', 'hameconnage');
    vi.mocked(axios.put).mockRejectedValueOnce(new Error('403'));

    await expect(verifieResultatTestARevendiquer()).resolves.toBeUndefined();

    expect(axios.put).toHaveBeenCalledTimes(2);
    expect(localStorage.getItem('idTestRevendication-exposition')).toBe('r-exposition');
    expect(localStorage.getItem('idTestRevendication-hameconnage')).toBeNull();
  });
});
