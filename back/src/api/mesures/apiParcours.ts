import { createObjectCsvStringifier } from 'csv-writer';
import DOMPurify from 'isomorphic-dompurify';

import { estUnParcours } from '@metier/parcours.js';
import type { Utilisateur } from '@metier/utilisateur.js';
import { AvisMesureDonne } from '@bus/evenements/avisMesureDonne.js';
import { AvisParcoursDonné } from '@bus/evenements/avisParcoursDonne.js';
import { generateurDocument } from '@infra/generateurDocument.js';

import type { ConfigurationServeur } from '../configurationServeur.js';
import { valideLeCorpsJSON } from '../msc/corpsJson.js';
import { schemaRessourceAvisParcours } from '../ressourceAvisParcours.schema.js';
import { corpsVide } from '../zod.js';
import { mesurePresentation } from './mesurePresentation.js';
import { schemaRessourceAvisMesure } from './ressourceAvisMesure.schema.js';
import { schemaRessourceModule } from './schemaRessourceModule.schema.js';

const introuvable = () => new Response('Not Found', { status: 404 });
const erreurServeur = () => new Response('Internal Server Error', { status: 500 });

export const apiParcours = ({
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
  mesure: async (id: string, utilisateur?: Utilisateur) => {
    const mesure = await entrepotMesure.parId(id);
    if (!mesure) return introuvable();
    return Response.json(await mesurePresentation(mesure, utilisateur?.estPriseEnCompte(mesure) ?? false));
  },
  module: async (id: string, utilisateur?: Utilisateur) => {
    if (!schemaRessourceModule.safeParse({ idModule: id }).success) return introuvable();
    const module = await entrepôtModule.parId(Number.parseInt(id));
    if (!module) return introuvable();
    if (!utilisateur) return erreurServeur();
    const mesures = await Promise.all(
      module.mesures.map((mesure) => mesurePresentation(mesure, utilisateur.estPriseEnCompte(mesure)))
    );
    return Response.json({
      nom: module.nom,
      description: module.description,
      cibleBadge: module.cibleDéblocageBadgeCyberdépart(),
      mesures: mesures.toSorted((a, b) => a.ordre - b.ordre),
    });
  },
  parcoursComplet: async (utilisateur?: Utilisateur) => {
    if (!utilisateur) return erreurServeur();
    const modules = await entrepôtModule.tous();
    return Response.json({
      modules: modules
        .toSorted((a, b) => a.id - b.id)
        .map((module) => ({
          ...module,
          nombreMesuresTotal: module.nombreDeMesures(),
          cibleBadge: module.cibleDéblocageBadgeCyberdépart(),
          nombreMesuresPrisesEnCompte: utilisateur.nombreDeMesuresPrisesEnCompte(module),
          mesures: module.mesures
            .map((mesure) => ({ ...mesure, estPriseEnCompte: utilisateur.estPriseEnCompte(mesure) }))
            .toSorted((a, b) => a.ordre - b.ordre),
        })),
    });
  },
  prendEnCompte: async (requête: Request, id: string, utilisateur?: Utilisateur) => {
    const validation = await valideLeCorpsJSON(requête, corpsVide);
    if ('erreur' in validation) return validation.erreur;
    const mesure = await entrepotMesure.parId(id);
    if (!mesure) return introuvable();
    if (!utilisateur) return erreurServeur();

    const module = await entrepôtModule.pourLaMesure(mesure);
    const résultat = await utilisateur.prendEnCompte({
      mesure,
      entrepotMesure,
      entrepotPriseEnCompte,
      busEvenements,
      module,
    });
    await entrepotUtilisateur.metsAJour(utilisateur);
    return Response.json(résultat, { status: 201 });
  },
  avisMesure: async (requête: Request, id: string, utilisateur?: Utilisateur) => {
    const validation = await valideLeCorpsJSON(requête, schemaRessourceAvisMesure);
    if ('erreur' in validation) return validation.erreur;
    const mesure = await entrepotMesure.parId(id);
    if (!mesure) return introuvable();
    if (!utilisateur) return erreurServeur();
    const { retour } = validation.données;

    await busEvenements.publie(
      new AvisMesureDonne({
        idUtilisateur: utilisateur.emailHache(),
        idMesure: id,
        parcours: utilisateur.parcoursActuel() ?? undefined,
        titreMesure: mesure.titre,
        retour,
        ...(retour === 'NEGATIF' && { commentaire: validation.données.commentaire }),
      })
    );
    return new Response(null, { status: 201 });
  },
  avisParcours: async (requête: Request, pageSource: string | undefined, utilisateur?: Utilisateur) => {
    const validation = await valideLeCorpsJSON(requête, schemaRessourceAvisParcours);
    if ('erreur' in validation) return validation.erreur;
    if (!utilisateur) return erreurServeur();
    const parcours = utilisateur.parcoursActuel() ?? undefined;
    if (!estUnParcours(parcours)) {
      rapporteur.erreur(`Impossible de poster un avis parcours pour cet utilisateur: ${utilisateur.emailHache}`);
      return erreurServeur();
    }

    const avis = { ...validation.données, pageSource, emailDeContact: utilisateur.email, parcours };
    await messagerieInstantanee.notifieUnAvisParcours(avis);
    await busEvenements.publie(new AvisParcoursDonné(avis));
    return new Response('Created', { status: 201 });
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
    const csv = '\uFEFF' + (exportCsv.getHeaderString() ?? '') + exportCsv.stringifyRecords(lignes);
    return new Response(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename=mesures.csv',
      },
    });
  },
  récompenses: async (format: 'visuels' | 'attestation', utilisateur?: Utilisateur) => {
    const module = await entrepôtModule.parId(1);
    if (!module || !utilisateur) return erreurServeur();
    const cible = module.cibleDéblocageBadgeCyberdépart()!;
    if (utilisateur.nombreDeMesuresPrisesEnCompte(module) < cible) return new Response('Forbidden', { status: 403 });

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
    const nom = format === 'attestation' ? 'attestation_badge_cyberdepart.zip' : 'visuels_cyberdepart.zip';
    return new Response(Uint8Array.from(archive), {
      headers: {
        'Content-Type': 'application/zip',
        'Content-Disposition': 'attachment; filename=' + nom,
      },
    });
  },
});
