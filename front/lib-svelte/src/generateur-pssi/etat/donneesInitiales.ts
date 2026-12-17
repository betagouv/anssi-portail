import { documentsParDéfaut } from '../referentiels/documents';
import {
  engagementsDirigeantParDéfaut,
  responsabilitésDirigeantParDéfaut,
  rôlesParDéfaut,
} from '../referentiels/gouvernance';
import { objectifsParDéfaut } from '../referentiels/objectifs';
import { politiquesSécurité } from '../referentiels/politiques';
import type { DonnéesPssi, ÉlémentCochable } from './etatPssi.types';

export const créeIdentifiant = (): string => crypto.randomUUID();

const élémentsParDéfaut = (textes: string[], coché: boolean): ÉlémentCochable[] =>
  textes.map((texte) => ({ texte, coché, personnalisé: false }));

const déclencheursRévisionParDéfaut: ÉlémentCochable[] = [
  { texte: 'Incident de sécurité significatif', coché: true, personnalisé: false },
  { texte: "Changement majeur de l'organisation ou du système d'information", coché: true, personnalisé: false },
  { texte: 'Évolution réglementaire ou contractuelle', coché: true, personnalisé: false },
  { texte: "Résultat d'audit ou d'analyse de risques", coché: false, personnalisé: false },
];

export const créeDonnéesInitiales = (): DonnéesPssi => ({
  organisation: {
    nom: '',
    secteurs: [],
    réglementations: { rgpd: true, nis2: '', dora: false, hds: false, référentielsÉtat: false, autre: '' },
  },
  périmètre: { entitésEtSites: '', activitésCritiques: '', exclusions: '' },
  gouvernance: {
    dirigeant: {
      fonction: '',
      nom: '',
      responsabilités: responsabilitésDirigeantParDéfaut,
      engagements: élémentsParDéfaut(engagementsDirigeantParDéfaut, false),
    },
    rôles: rôlesParDéfaut.map((rôle) => ({ ...rôle, id: créeIdentifiant() })),
    pilotage: '',
  },
  objectifs: {
    stratégie: '',
    objectifs: élémentsParDéfaut(objectifsParDéfaut, false),
    politiques: Object.fromEntries(
      politiquesSécurité.map(({ id, règles }) => [id, { règlesRetenues: règles.map(() => true), précisions: '' }])
    ),
    politiquesPersonnalisées: [],
  },
  exigences: {
    documents: documentsParDéfaut.map((document) => ({ ...document, id: créeIdentifiant() })),
    exigencesSectorielles: '',
  },
  diffusion: { destinataires: '', moyens: '', preuve: '' },
  revue: { fréquence: 'annuelle', responsable: '', événements: structuredClone(déclencheursRévisionParDéfaut) },
  approbation: { version: '1.0', date: '', lieu: '' },
});
