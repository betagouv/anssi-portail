import { ok } from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { favoris } from '#server/application/favoris/favoris';
import { configurationDeTestDuServeur } from '#tests/support/fauxObjets';
import { jeanneDupont } from '#tests/support/objetsPretsALEmploi';
import { EntrepotFavoriMemoire } from '#tests/support/persistance/entrepotFavoriMemoire';
import { EntrepotUtilisateurMemoire } from '#tests/support/persistance/entrepotUtilisateurMemoire';
import { beforeEach, describe, expect, it } from 'vitest';

import { EntrepotUtilisateur } from '@metier/entrepotUtilisateur.js';

describe('La lecture des favoris partagés', () => {
  let service: ReturnType<typeof favoris>;
  let entrepotFavori: EntrepotFavoriMemoire;
  let entrepotUtilisateur: EntrepotUtilisateur;

  beforeEach(async () => {
    entrepotFavori = new EntrepotFavoriMemoire();
    entrepotUtilisateur = new EntrepotUtilisateurMemoire();
    service = favoris({
      ...configurationDeTestDuServeur,
      entrepotFavori,
      entrepotUtilisateur,
    });
    await entrepotUtilisateur.ajoute(jeanneDupont);
    await entrepotFavori.ajoute({
      utilisateur: jeanneDupont,
      idItemCyber: '/services/mon-super-service',
    });
    await entrepotFavori.ajoute({
      utilisateur: jeanneDupont,
      idItemCyber: '/services/mon-autre-super-service',
    });
  });

  it("retourne les favoris de l'utilisateur qui a partagé sa liste", async () => {
    ok(jeanneDupont.idListeFavoris);
    const partage = await service.partage(jeanneDupont.idListeFavoris);

    expect(partage?.prenom).toBe('Jeanne');
    expect(partage?.favorisPartages).toEqual(['/services/mon-super-service', '/services/mon-autre-super-service']);
  });

  it('ignore le partage si aucun utilisateur ne possède cet id de liste de favoris', async () => {
    const partage = await service.partage(randomUUID());

    expect(partage).toBeUndefined();
  });

  it("ignore le partage si l'id de la liste de favoris n'est pas un uuid", async () => {
    const partage = await service.partage('pasunuuid');

    expect(partage).toBeUndefined();
  });
});
