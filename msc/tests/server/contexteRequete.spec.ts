import { IncomingMessage, ServerResponse } from 'node:http';
import { Socket } from 'node:net';
import { initialiseContexteRequête } from '#server/contexteRequete';
import { configurationDeTestDuServeur } from '#tests/support/fauxObjets';
import { jeanneDupont } from '#tests/support/objetsPretsALEmploi';
import { EntrepotUtilisateurMemoire } from '#tests/support/persistance/entrepotUtilisateurMemoire';
import { expect, it, vi } from 'vitest';

it('partage la recherche utilisateur et oublie le profil à la déconnexion', async () => {
  const entrepotUtilisateur = new EntrepotUtilisateurMemoire();
  await entrepotUtilisateur.ajoute(jeanneDupont);
  const recherche = vi.spyOn(entrepotUtilisateur, 'parEmailHache');
  const requête = Object.assign(new IncomingMessage(new Socket()), {
    session: { email: jeanneDupont.email, token: 'valide' },
  });
  const créeContexte = initialiseContexteRequête({ ...configurationDeTestDuServeur, entrepotUtilisateur });
  const contexte = créeContexte(requête, new ServerResponse(requête), 200);

  const [résultats, navigation] = await Promise.all([contexte.maturité.résultats(), contexte.chargeProfilNavigation()]);
  expect(résultats).toEqual([]);
  expect(navigation).toEqual({
    nom: jeanneDupont.nom,
    prenom: jeanneDupont.prenom,
    estAgentAnssi: true,
    codeActivite: '84.11Z',
    codeRegion: 'FR-971',
    parcoursSecurisation: { parcoursActuel: jeanneDupont.parcoursActuel() },
  });
  expect(recherche).toHaveBeenCalledTimes(1);

  contexte.proConnect.fermeSession();
  expect(contexte.sessionAuthentifiée()).toBe(false);
  expect(await contexte.chargeProfilNavigation()).toBeUndefined();
  expect(await contexte.maturité.résultats()).toBeUndefined();
  expect(recherche).toHaveBeenCalledTimes(1);
});
