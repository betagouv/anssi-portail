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

describe("La ressource du rappel de mise à jour de l'annuaire des contacts", () => {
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
      const ressource = request(serveur).get('/api/outils/rappel-mise-a-jour-annuaire-contacts.ics');
      return mode === 'connecté'
        ? ressource.set('Cookie', [encodeSession({ email: jeanneDupont.email, token: 'valide' })])
        : ressource;
    };

    it('sers un fichier au format ics', async () => {
      const { headers } = await récupèrelÉvènement();

      expect(headers['content-type']).toBe('text/calendar; charset=utf-8');
      expect(headers['content-disposition']).toBe('attachment; filename=rappel-mise-a-jour-annuaire-contacts.ics');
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
      expect(lignes[8]).toBe("SUMMARY:MesServicesCyber - Mettre à jour l'annuaire de contacts en cas de crise cyber");
      expect(lignes[12]).toBe(
        "DESCRIPTION:Il y a un an\\, vous avez constitué votre annuaire de crise cyber. En cas d'attaque\\, c'est ce document\\, imprimé et lisible sans réseau\\, qui vous permettra de joindre les bonnes personnes rapidement.\\n\\n" +
          "Pour qu'il reste fiable\\, prenez quelques minutes pour le vérifier :\\n\\n" +
          '- Les personnes ont-elles changé (départ\\, arrivée\\, changement de poste) ?\\n\\n' +
          '- Vos prestataires et leurs contacts (informatique\\, hébergeur\\, assureur\\, banque) sont-ils toujours les mêmes ?\\n\\n' +
          '- Les numéros et adresses e-mail sont-ils toujours valides ?\\n\\n\\n\\n' +
          'Pensez ensuite à dater la nouvelle version\\, à réimprimer le document et à remplacer les anciens exemplaires\\, y compris ceux conservés hors du bureau.\\n\\n' +
          '- Retrouvez le modèle et la mesure sur MesServicesCyber : https://messervices.cyber.gouv.fr'
      );
      expect(lignes[13]).toBe('RRULE:FREQ=YEARLY');
      expect(lignes[14]).toBe('BEGIN:VALARM');
      expect(lignes[15]).toBe('ACTION:DISPLAY');
      expect(lignes[16]).toBe("DESCRIPTION:RAPPEL : mettre à jour l'annuaire de contacts en cas de crise cyber");
      expect(lignes[17]).toBe('TRIGGER:PT0S');
      expect(lignes[18]).toBe('END:VALARM');
      expect(lignes[19]).toBe('END:VEVENT');
      expect(lignes[20]).toBe('END:VCALENDAR');
    });
  });
});
