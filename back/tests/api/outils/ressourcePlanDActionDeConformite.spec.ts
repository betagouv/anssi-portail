import { readFile } from 'node:fs/promises';
import request from 'supertest';
import { describe, expect, it } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

import { creeServeur } from '@api/msc/index.js';
import { OutilTéléchargé } from '@bus/evenements/outilTelecharge.js';

import { MockBusEvenement } from '../../bus/busPourLesTests.js';
import { EntrepotUtilisateurMemoire } from '../../persistance/entrepotUtilisateurMemoire.js';
import { encodeSession } from '../cookie.js';
import { configurationDeTestDuServeur, fauxFournisseurDeChemin, fauxRapporteur } from '../fauxObjets.js';
import { jeanneDupont } from '../objetsPretsALEmploi.js';

const outil = 'plan-daction-de-conformite.xlsx';
const url = `/api/outils/${outil}`;

describe('La ressource du plan d’action de conformité', () => {
  it('envoie le XLSX original et publie le téléchargement pour un utilisateur connecté', async () => {
    const busEvenements = new MockBusEvenement(fauxRapporteur);
    const entrepotUtilisateur = new EntrepotUtilisateurMemoire();
    await entrepotUtilisateur.ajoute(jeanneDupont);
    const serveur = creeServeur({ ...configurationDeTestDuServeur, busEvenements, entrepotUtilisateur });
    const cookie = encodeSession({ email: jeanneDupont.email, token: 'valide' });

    const { body, headers, status } = await request(serveur)
      .get(url)
      .set('Cookie', cookie)
      .buffer(true)
      .parse((réponse, callback) => {
        const morceaux: Buffer[] = [];
        réponse.on('data', (morceau: Buffer) => morceaux.push(morceau));
        réponse.on('end', () => callback(null, Buffer.concat(morceaux)));
      });

    expect(status).toBe(HttpStatusCode.Ok);
    expect(headers['content-type']).toBe('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    expect(headers['content-disposition']).toBe(`attachment; filename=${outil}`);
    expect(body).toEqual(await readFile(fauxFournisseurDeChemin.back.planDActionDeConformité()));
    expect(busEvenements.recupereEvenement(OutilTéléchargé)).toMatchObject({ email: jeanneDupont.email, outil });
  });

  it('refuse un utilisateur non connecté', async () => {
    const { status } = await request(creeServeur(configurationDeTestDuServeur)).get(url);

    expect(status).toBe(HttpStatusCode.Unauthorized);
  });
});
