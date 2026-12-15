import { type Express } from 'express';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

import { EntrepotUtilisateur } from '@metier/entrepotUtilisateur.js';
import { Outil } from '@metier/outils/outils.js';
import { creeServeur } from '@api/msc/index.js';
import { OutilTéléchargé } from '@bus/evenements/outilTelecharge.js';

import { MockBusEvenement } from '../../bus/busPourLesTests.js';
import { fabriqueAdaptateurHorloge } from '../../infra/adaptateurHorlogePourLesTests.js';
import { EntrepotUtilisateurMemoire } from '../../persistance/entrepotUtilisateurMemoire.js';
import { encodeSession } from '../cookie.js';
import { configurationDeTestDuServeur, fauxRapporteur } from '../fauxObjets.js';
import { jeanneDupont } from '../objetsPretsALEmploi.js';

const rappelRevueComptesUtilisateurs = 'rappel-revue-comptes-utilisateurs.ics';
const rappelRevueDroitsDAccès = 'rappel-revue-droits-d-acces.ics';
const rappelMiseAJourCartographie = 'rappel-mise-a-jour-cartographie.ics';
const rappelRevuePolitiquesDeSécurité = 'rappel-revue-politiques-de-securite.ics';
const rappelTestRestaurationSauvegardes = 'rappel-test-restauration-sauvegardes.ics';

describe('La ressource générique de rappel ICS', () => {
  const outilsIcs = [
    'rappel-mise-a-jour-annuaire-contacts.ics',
    'rappel-mise-a-jour-liste-d-activites.ics',
    'rappel-mise-a-jour-liste-prestataires-et-fournisseurs.ics',
    'rappel-mise-a-jour-liste-interconnexions.ics',
    'rappel-mise-a-jour-inventaire-composants-obsoletes.ics',
    rappelRevueComptesUtilisateurs,
    rappelRevueDroitsDAccès,
    rappelMiseAJourCartographie,
    rappelRevuePolitiquesDeSécurité,
    rappelTestRestaurationSauvegardes,
  ] satisfies Outil[];

  let serveur: Express;
  let busEvenements: MockBusEvenement;
  let entrepotUtilisateur: EntrepotUtilisateur;

  beforeEach(async () => {
    busEvenements = new MockBusEvenement(fauxRapporteur);
    entrepotUtilisateur = new EntrepotUtilisateurMemoire();
    await entrepotUtilisateur.ajoute(jeanneDupont);

    const adaptateurHorloge = fabriqueAdaptateurHorloge('2026-10-14T05:00:00Z');
    serveur = creeServeur({
      ...configurationDeTestDuServeur,
      adaptateurHorloge: adaptateurHorloge,
      busEvenements,
      entrepotUtilisateur,
    });
  });

  describe.each(outilsIcs)('sur une requête GET de %s', (outil) => {
    const récupère = (mode: 'connecté' | 'non-connecté' = 'connecté') => {
      const ressource = request(serveur).get(`/api/outils/${outil}`);
      return mode === 'connecté'
        ? ressource.set('Cookie', [encodeSession({ email: jeanneDupont.email, token: 'valide' })])
        : ressource;
    };

    it('réponds 200', async () => {
      const { status } = await récupère();

      expect(status).toBe(HttpStatusCode.Ok);
    });

    it('sers un fichier au format ics nommé comme l’outil', async () => {
      const { headers } = await récupère();

      expect(headers['content-type']).toBe('text/calendar; charset=utf-8');
      expect(headers['content-disposition']).toBe(`attachment; filename=${outil}`);
    });

    it('refuse un utilisateur non connecté', async () => {
      const { status } = await récupère('non-connecté');

      expect(status).toBe(HttpStatusCode.Unauthorized);
    });

    it('publie un évènement de téléchargement', async () => {
      await récupère();

      expect(busEvenements.aRecuUnEvenement(OutilTéléchargé)).toBe(true);
      const évènement = busEvenements.recupereEvenement(OutilTéléchargé);
      expect(évènement!.outil).toBe(outil);
      expect(évènement!.email).toBe(jeanneDupont.email);
    });
  });

  it.each([
    {
      outil: rappelRevueComptesUtilisateurs,
      titre: 'MesServicesCyber - Faire la revue annuelle des comptes utilisateurs',
      alarme: 'RAPPEL : faire la revue annuelle des comptes utilisateurs',
      pointsDeRevue: [
        "dispose-t-il bien d'un compte individuel ?",
        'pas de compte partagé à plusieurs',
        'compte inactif depuis longtemps) sont-ils désactivés ?',
        'Les comptes à privilèges sont-ils toujours justifiés',
        'la faire valider par les responsables métiers.',
      ],
    },
    {
      outil: rappelRevueDroitsDAccès,
      titre: "MesServicesCyber - Faire la revue annuelle des droits d'accès",
      alarme: "RAPPEL : faire la revue annuelle des droits d'accès",
      pointsDeRevue: [
        'Les personnes qui ont changé de poste ont-elles perdu les droits liés à leur ancienne fonction ?',
        'Chaque utilisateur a-t-il toujours besoin des droits qui lui sont attribués, et à ce niveau ?',
        "Les droits d'administration sont-ils limités aux personnes qui en ont réellement besoin ?",
        'Les responsables de chaque application ou équipement ont-ils validé la liste ?',
        'personnes ayant validé, modifications effectuées.',
      ],
    },
    {
      outil: rappelMiseAJourCartographie,
      titre: "MesServicesCyber - Mettre à jour la cartographie du système d'information",
      alarme: "RAPPEL : mettre à jour la cartographie du système d'information",
      pointsDeRevue: [
        "De nouvelles activités ou applications sont-elles apparues, d'autres ont-elles été arrêtées ?",
        "Les équipements, les serveurs, le réseau ou l'hébergement ont-ils changé ?",
        "Les flux entre applications et les interconnexions avec l'extérieur sont-ils toujours les mêmes ?",
        'Le responsable de la cartographie est-il toujours le même ?',
        "remplacer la version papier conservée à l'abri du système d'information.",
      ],
    },
    {
      outil: rappelRevuePolitiquesDeSécurité,
      titre: 'MesServicesCyber - Faire la revue annuelle des politiques de sécurité',
      alarme: 'RAPPEL : faire la revue annuelle des politiques de sécurité',
      pointsDeRevue: [
        'Les noms, les rôles et les prestataires cités sont-ils toujours à jour ?',
        "Les évolutions réglementaires de l'année sont-elles prises en compte ?",
        'Les nouveaux outils, sites ou services sont-ils bien couverts ?',
        "Faut-il reconduire le document en l'état, le mettre à jour à la marge ou le refondre ?",
        'faire revalider les documents modifiés par le dirigeant, à les rediffuser et à tracer la revue',
      ],
    },
    {
      outil: rappelTestRestaurationSauvegardes,
      titre: 'MesServicesCyber - Tester la restauration des sauvegardes',
      alarme: 'RAPPEL : tester la restauration des sauvegardes',
      pointsDeRevue: [
        "Une sauvegarde qui n'a jamais été restaurée n'est pas une garantie",
        'Prenez le temps de renouveler ce test',
        'Pour chaque système à protéger, pouvez-vous restaurer les données dans un délai acceptable ?',
        'Les données restaurées sont-elles complètes ?',
        'Le système restauré fonctionne-t-il correctement ?',
        'De nouveaux systèmes ont-ils été ajoutés et doivent-ils être testés ?',
        'Pensez ensuite à tracer les résultats (date, périmètre, succès ou échec, actions correctives), et à corriger puis tester à nouveau toute sauvegarde défaillante.',
      ],
    },
  ])('programme le rappel annuel $outil avec ses consignes', async ({ outil, titre, alarme, pointsDeRevue }) => {
    const { text } = await request(serveur)
      .get(`/api/outils/${outil}`)
      .set('Cookie', [encodeSession({ email: jeanneDupont.email, token: 'valide' })]);

    const lignes = text.replace(/\r\n[ \t]/g, '').split('\r\n');
    expect(lignes).toEqual(
      expect.arrayContaining([
        'BEGIN:VCALENDAR',
        `SUMMARY:${titre}`,
        'DTSTART:20271014T090000Z',
        'DTEND:20271014T093000Z',
        'RRULE:FREQ=YEARLY',
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        `DESCRIPTION:${alarme}`,
        'TRIGGER:PT0S',
        'END:VALARM',
        'END:VCALENDAR',
      ])
    );
    const description = lignes.find((ligne) => ligne.startsWith('DESCRIPTION:Il y a un an'));
    for (const point of pointsDeRevue) {
      expect(description).toContain(point.replaceAll(',', '\\,'));
    }
    expect(description).toContain('https://messervices.cyber.gouv.fr');
  });
});
