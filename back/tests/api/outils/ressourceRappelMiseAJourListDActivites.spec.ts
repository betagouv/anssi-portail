import { type Express } from 'express';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { EntrepotUtilisateur } from '@metier/entrepotUtilisateur.js';
import { creeServeur } from '@api/msc/index.js';
import { AdaptateurHorloge } from '@infra/adaptateurHorloge.js';

import { MockBusEvenement } from '../../bus/busPourLesTests.js';
import { EntrepotUtilisateurMemoire } from '../../persistance/entrepotUtilisateurMemoire.js';
import { encodeSession } from '../cookie.js';
import { configurationDeTestDuServeur, fauxAdaptateurHorloge, fauxRapporteur } from '../fauxObjets.js';
import { jeanneDupont } from '../objetsPretsALEmploi.js';

describe('La ressource du rappel de mise à jour de la liste des activités', () => {
  let serveur: Express;
  let adaptateurHorloge: AdaptateurHorloge;
  let busEvenements: MockBusEvenement;
  let entrepotUtilisateur: EntrepotUtilisateur;

  beforeEach(async () => {
    busEvenements = new MockBusEvenement(fauxRapporteur);
    entrepotUtilisateur = new EntrepotUtilisateurMemoire();

    await entrepotUtilisateur.ajoute(jeanneDupont);
    adaptateurHorloge = {
      ...fauxAdaptateurHorloge,
    };

    serveur = creeServeur({
      ...configurationDeTestDuServeur,
      adaptateurHorloge,
      busEvenements,
      entrepotUtilisateur,
    });
    vi.stubEnv('TZ', 'UTC');
  });
  afterEach(async () => {
    vi.unstubAllEnvs();
  });

  describe('sur une requête GET', () => {
    const récupèrelÉvènement = async (mode: 'connecté' | 'non-connecté' = 'connecté') => {
      const ressource = request(serveur).get('/api/outils/rappel-mise-a-jour-liste-d-activites.ics');
      return mode === 'connecté'
        ? ressource.set('Cookie', [encodeSession({ email: jeanneDupont.email, token: 'valide' })])
        : ressource;
    };

    it('sers un fichier au format ics', async () => {
      const { headers } = await récupèrelÉvènement();

      expect(headers['content-type']).toBe('text/calendar; charset=utf-8');
      expect(headers['content-disposition']).toBe('attachment; filename=rappel-mise-a-jour-liste-d-activites.ics');
    });

    it('renvoi un évènement calendrier', async () => {
      const { text } = await récupèrelÉvènement();

      const lignes = text.replace(/\r\n[ \t]/g, '').split('\r\n');
      expect(lignes[0]).toBe('BEGIN:VCALENDAR');
      expect(lignes[1]).toBe('VERSION:2.0');
      expect(lignes[2]).toBe('CALSCALE:GREGORIAN');
      expect(lignes[3]).toBe('PRODID:-//ANSSI//NONSGML MesServicesCyber//FR');
      expect(lignes[4]).toBe('METHOD:PUBLISH');
      expect(lignes[5]).toBe('X-PUBLISHED-TTL:PT1H');
      expect(lignes[6]).toBe('BEGIN:VEVENT');
      expect(lignes[8]).toBe("SUMMARY:MesServicesCyber - Mettre à jour la liste d'activités");
      expect(lignes[12]).toBe(
        'DESCRIPTION:Il y a un an\\, vous avez recensé les activités et les systèmes à protéger en priorité. C’est ce document\\, tenu à jour\\, qui vous permet de savoir ce qui doit être sécurisé et remis en marche en premier en cas d’attaque.\\n\\n\\n\\n' +
          'Pour qu’il reste fiable\\, prenez quelques minutes pour le vérifier :\\n\\n' +
          '- Les activités prioritaires sont-elles toujours les mêmes (nouvelle activité\\, activité arrêtée ou devenue critique) ?\\n\\n' +
          '- Les responsables de chaque activité ont-ils changé (départ\\, arrivée\\, changement de poste) ?\\n\\n' +
          '- Les outils\\, logiciels\\, équipements et services numériques utilisés sont-ils toujours les mêmes (nouvel outil\\, ancien serveur ou équipement oublié\\, changement de prestataire) ?\\n\\n\\n\\n' +
          'Pensez ensuite à dater la nouvelle version et à remplacer l’ancienne\\, y compris les exemplaires partagés avec vos collaborateurs.\\n\\n\\n\\n' +
          'Retrouvez le modèle et la mesure sur MesServicesCyber : [https://messervicescyber.beta.gouv.fr](https://messervicescyber.beta.gouv.fr)'
      );
      expect(lignes[13]).toBe('RRULE:FREQ=YEARLY');
      expect(lignes[14]).toBe('BEGIN:VALARM');
      expect(lignes[15]).toBe('ACTION:DISPLAY');
      expect(lignes[16]).toBe("DESCRIPTION:RAPPEL : mettre à jour la liste d'activités");
      expect(lignes[17]).toBe('TRIGGER:PT0S');
      expect(lignes[18]).toBe('END:VALARM');
      expect(lignes[19]).toBe('END:VEVENT');
      expect(lignes[20]).toBe('END:VCALENDAR');
    });
  });
});
