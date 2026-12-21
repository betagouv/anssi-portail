import { Express } from 'express';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { creeServeur } from '@api/msc/index.js';

import { configurationDeTestDuServeur } from './fauxObjets.js';

describe('Les items cyber', () => {
  let serveur: Express;

  beforeEach(() => {
    serveur = creeServeur(configurationDeTestDuServeur);
  });

  it('expose 43 items uniques et redirige l’URL avec slash final', async () => {
    const liste = await request(serveur).get('/api/items-cyber').expect(200).expect('Content-Type', /json/);
    await request(serveur).get('/api/items-cyber/').expect(308).expect('Location', '/api/items-cyber');
    expect(liste.body).toHaveLength(43);
    const typologies = liste.body.map(({ typologie }: { typologie: string }) => typologie);
    expect(typologies.filter((typologie: string) => typologie === 'service')).toHaveLength(18);
    expect(liste.body.slice(0, 5).map(({ id }: { id: string }) => id)).toEqual([
      '/ressources/reflexes-cyber',
      '/ressources/risques-cyber',
      '/services/mon-aide-cyber',
      '/services/nis2',
      '/services/mon-service-securise',
    ]);
    expect(typologies.filter((typologie: string) => typologie === 'outil')).toHaveLength(14);
    expect(typologies.filter((typologie: string) => typologie === 'contenu')).toHaveLength(11);
    expect(new Set(liste.body.map(({ id }: { id: string }) => id)).size).toBe(43);
    expect(liste.body.filter(({ contenuHtml }: { contenuHtml?: string }) => contenuHtml !== undefined)).toHaveLength(
      12
    );
    expect(liste.body.every((item: object) => !('lienInterne' in item))).toBe(true);
  });

  it('retrouve l’item par son nom de fichier et conserve ses données de fiche', async () => {
    const { body: reflexes } = await request(serveur).get('/api/items-cyber/reflexes-cyber').expect(200);
    expect(reflexes).toMatchObject({
      id: '/ressources/reflexes-cyber',
      typologie: 'outil',
      contenuHtml: expect.stringContaining('<table>'),
      cibleHtml: expect.stringContaining('organisations'),
      modifiéLe: '2025-03-26',
    });
    expect(reflexes.liens).toHaveLength(3);

    const { body: cnil } = await request(serveur).get('/api/items-cyber/cnil-reco').expect(200);
    expect(cnil.nom).toBe('Protection des données');
    expect(cnil.typologie).toBe('contenu');
    expect(cnil).not.toHaveProperty('contenuHtml');

    const { body: presse } = await request(serveur).get('/api/items-cyber/revue-presse').expect(200);
    expect(presse).not.toHaveProperty('lienExterne');
  });

  it('répond 404 pour un nom inconnu', async () => {
    await request(serveur).get('/api/items-cyber/inconnu').expect(404).expect('Content-Type', /json/);
  });
});
