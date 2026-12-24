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

describe('La ressource du rappel de mise à jour de la liste des interconnexions', () => {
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
      const ressource = request(serveur).get('/api/outils/rappel-mise-a-jour-liste-interconnexions.ics');
      return mode === 'connecté'
        ? ressource.set('Cookie', [encodeSession({ email: jeanneDupont.email, token: 'valide' })])
        : ressource;
    };

    it('sers un fichier au format ics', async () => {
      const { headers } = await récupèrelÉvènement();

      expect(headers['content-type']).toBe('text/calendar; charset=utf-8');
      expect(headers['content-disposition']).toBe('attachment; filename=rappel-mise-a-jour-liste-interconnexions.ics');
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
      expect(lignes[8]).toBe(
        "SUMMARY:MesServicesCyber - Mettre à jour la liste des interconnexions du système d'information"
      );
      expect(lignes[12]).toBe(
        "DESCRIPTION:Il y a un an\\, vous avez dressé la liste des interconnexions de votre système d'information avec les autres systèmes\\, avec un point de contact pour chacune. En cas d'incident\\, c'est cette liste qui vous permettra de savoir ce qui entre et sort de votre SI\\, et qui appeler.\\n\\n" +
          "Pour qu'elle reste fiable\\, prenez quelques minutes pour la vérifier :\\n\\n" +
          '- Des interconnexions ont-elles été ajoutées\\, modifiées ou supprimées (VPN\\, services en ligne\\, télémaintenance\\, flux avec des partenaires) ?\\n\\n' +
          '- Les systèmes concernés\\, des deux côtés\\, sont-ils toujours les mêmes ?\\n\\n' +
          '- Les points de contact opérationnels chez vos partenaires et prestataires sont-ils toujours valides ?\\n\\n' +
          'Pensez ensuite à dater la nouvelle version et à remplacer les anciens exemplaires.\\n\\n' +
          '- Retrouvez le modèle et la mesure sur MesServicesCyber : https://messervices.cyber.gouv.fr'
      );
      expect(lignes[13]).toBe('RRULE:FREQ=YEARLY');
      expect(lignes[14]).toBe('BEGIN:VALARM');
      expect(lignes[15]).toBe('ACTION:DISPLAY');
      expect(lignes[16]).toBe(
        "DESCRIPTION:Rappel : mettre à jour la liste des interconnexions du système d'information"
      );
      expect(lignes[17]).toBe('TRIGGER:PT0S');
      expect(lignes[18]).toBe('END:VALARM');
      expect(lignes[19]).toBe('END:VEVENT');
      expect(lignes[20]).toBe('END:VCALENDAR');
    });
  });
});
