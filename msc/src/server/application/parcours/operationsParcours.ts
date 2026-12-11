import { createObjectCsvStringifier } from 'csv-writer';
import DOMPurify from 'isomorphic-dompurify';

import { estUnParcours } from '@metier/parcours.js';
import type { Utilisateur } from '@metier/utilisateur.js';
import { AvisMesureDonne } from '@bus/evenements/avisMesureDonne.js';
import { AvisParcoursDonné } from '@bus/evenements/avisParcoursDonne.js';
import { generateurDocument } from '@infra/generateurDocument.js';

import type { ConfigurationServeur } from '../../configurationServeur.js';
import type { SaisieAvisParcours } from './avis.js';

export const opérationsParcours = ({
  adaptateurCompression,
  busEvenements,
  entrepotMesure,
  entrepôtModule,
  entrepotPriseEnCompte,
  entrepotUtilisateur,
  fournisseurChemin,
  messagerieInstantanee,
  rapporteur,
  serviceRécompensesCyberDépart,
}: ConfigurationServeur) => ({
  prendEnCompte: async (id: string, utilisateur?: Utilisateur) => {
    const mesure = await entrepotMesure.parId(id);
    if (!mesure) return 'mesure-introuvable' as const;
    if (!utilisateur) return 'indisponible' as const;

    const module = await entrepôtModule.pourLaMesure(mesure);
    const résultat = await utilisateur.prendEnCompte({
      mesure,
      entrepotMesure,
      entrepotPriseEnCompte,
      busEvenements,
      module,
    });
    await entrepotUtilisateur.metsAJour(utilisateur);
    return résultat;
  },
  avisMesure: async (
    id: string,
    retour: 'POSITIF' | 'NEGATIF',
    commentaire: string | undefined,
    utilisateur?: Utilisateur
  ) => {
    const mesure = await entrepotMesure.parId(id);
    if (!mesure) return 'mesure-introuvable' as const;
    if (!utilisateur) return 'indisponible' as const;

    await busEvenements.publie(
      new AvisMesureDonne({
        idUtilisateur: utilisateur.emailHache(),
        idMesure: id,
        parcours: utilisateur.parcoursActuel() ?? undefined,
        titreMesure: mesure.titre,
        retour,
        ...(retour === 'NEGATIF' && { commentaire }),
      })
    );
    return 'enregistré' as const;
  },
  avisParcours: async (saisie: SaisieAvisParcours, pageSource: string | undefined, utilisateur?: Utilisateur) => {
    if (!utilisateur) return 'indisponible' as const;
    const parcours = utilisateur.parcoursActuel() ?? undefined;
    if (!estUnParcours(parcours)) {
      rapporteur.erreur(`Impossible de poster un avis parcours pour cet utilisateur: ${utilisateur.emailHache}`);
      return 'indisponible' as const;
    }

    const avis = { ...saisie, pageSource, emailDeContact: utilisateur.email, parcours };
    await messagerieInstantanee.notifieUnAvisParcours(avis);
    await busEvenements.publie(new AvisParcoursDonné(avis));
    return 'enregistré' as const;
  },
  exporteCsv: async () => {
    const exportCsv = createObjectCsvStringifier({
      fieldDelimiter: ';',
      alwaysQuote: true,
      header: [
        { id: 'module', title: 'Titre du module' },
        { id: 'mesure', title: 'Titre de la mesure' },
        { id: 'description', title: 'Description de la mesure' },
      ],
    });
    const modules = await entrepôtModule.tous();
    const lignes = modules.flatMap((module) =>
      module.mesures.map((mesure) => ({
        module: module.nom,
        mesure: mesure.titre,
        description: DOMPurify.sanitize(mesure.explications, { ALLOWED_TAGS: [] }),
      }))
    );
    return '\uFEFF' + (exportCsv.getHeaderString() ?? '') + exportCsv.stringifyRecords(lignes);
  },
  récompenses: async (format: 'visuels' | 'attestation', utilisateur?: Utilisateur) => {
    const module = await entrepôtModule.parId(1);
    if (!module || !utilisateur) return 'indisponible' as const;
    if (!utilisateur.aDébloquéLeBadgeCyberdépart(module)) return 'badge-verrouillé' as const;

    const nomOrganisation = (await utilisateur.organisation()).nom;
    const bannière = await serviceRécompensesCyberDépart.genereBanniere({ nomOrganisation });
    const badge = await serviceRécompensesCyberDépart.récupèreBadge();

    const fichiers = [
      { nom: 'banniere.png', buffer: bannière },
      { nom: format === 'attestation' ? 'badge.png' : 'visuel.png', buffer: badge },
    ];
    if (format === 'attestation') {
      const attestation = await generateurDocument({
        cheminFichier: fournisseurChemin.back.attestationTypCyberdepart(),
        données: { organisation: nomOrganisation },
        polices: [
          {
            fontPaths: [
              fournisseurChemin.front.police('Marianne-Regular.ttf'),
              fournisseurChemin.front.police('Marianne-Bold.ttf'),
            ],
          },
        ],
      });
      fichiers.push({ nom: 'attestation.pdf', buffer: attestation });
    }
    const archive = await adaptateurCompression.génèreArchive(fichiers);
    return Uint8Array.from(archive);
  },
});
