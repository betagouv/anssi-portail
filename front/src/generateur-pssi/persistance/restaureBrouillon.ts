import { créeDonnéesInitiales, créeIdentifiant } from '../etat/donneesInitiales';
import type {
  DocumentAssocié,
  DonnéesPssi,
  ÉlémentCochable,
  FréquenceRévision,
  NatureRôle,
  NuméroÉtape,
  PolitiquePersonnalisée,
  Rôle,
  StatutDocument,
} from '../etat/etatPssi.types';
import { statutsDocument } from '../referentiels/documents';
import { nombreÉtapes } from '../referentiels/etapes';
import { politiquesSécurité } from '../referentiels/politiques';
import { libellésSecteursActivitéNis2 } from '../referentiels/secteurs';

export type Brouillon = {
  données: DonnéesPssi;
  étape: NuméroÉtape;
};

type Objet = Record<string, unknown>;

const estObjet = (valeur: unknown): valeur is Objet =>
  typeof valeur === 'object' && valeur !== null && !Array.isArray(valeur);

const texte = (valeur: unknown, défaut: string): string => (typeof valeur === 'string' ? valeur : défaut);

const booléen = (valeur: unknown, défaut: boolean): boolean => (typeof valeur === 'boolean' ? valeur : défaut);

const parmi = <T extends string>(valeur: unknown, valeursPossibles: readonly T[], défaut: T): T =>
  valeursPossibles.find((possible) => possible === valeur) ?? défaut;

const tableau = (valeur: unknown): unknown[] | undefined => (Array.isArray(valeur) ? valeur : undefined);

const identifiant = (valeur: unknown): string =>
  typeof valeur === 'string' && valeur !== '' ? valeur : créeIdentifiant();

/**
 * Les éléments par défaut suivent le référentiel actuel (un nouvel élément apparaît, un élément retiré disparaît) et
 * reprennent seulement l'état coché enregistré ; les éléments ajoutés par la personne sont conservés.
 */
const restaureÉlémentsCochables = (enregistrés: unknown, défauts: ÉlémentCochable[]): ÉlémentCochable[] => {
  const liste = tableau(enregistrés);
  if (!liste) return défauts;
  const éléments = liste.filter(estObjet);
  const parDéfaut = défauts.map((élément) => {
    const trouvé = éléments.find((enregistré) => !enregistré.personnalisé && enregistré.texte === élément.texte);
    return trouvé ? { ...élément, coché: booléen(trouvé.coché, élément.coché) } : élément;
  });
  const personnalisés = éléments
    .filter((élément) => élément.personnalisé === true && typeof élément.texte === 'string' && élément.texte !== '')
    .map((élément) => ({ texte: élément.texte as string, coché: booléen(élément.coché, true), personnalisé: true }));
  return [...parDéfaut, ...personnalisés];
};

const natures: readonly NatureRôle[] = ['interne', 'externe'];
const niveauxNis2 = ['', 'importante', 'essentielle'] as const;
const fréquences: readonly FréquenceRévision[] = ['annuelle', 'semestrielle', 'trimestrielle'];
const statuts: readonly StatutDocument[] = ['', ...statutsDocument.map(({ valeur }) => valeur)];

const restaureRôles = (enregistrés: unknown, défauts: Rôle[]): Rôle[] => {
  const liste = tableau(enregistrés);
  if (!liste) return défauts;
  return liste.filter(estObjet).map((rôle) => ({
    id: identifiant(rôle.id),
    intitulé: texte(rôle.intitulé, ''),
    titulaire: texte(rôle.titulaire, ''),
    nature: parmi(rôle.nature, natures, 'interne'),
    responsabilités: texte(rôle.responsabilités, ''),
  }));
};

const restaureDocuments = (enregistrés: unknown, défauts: DocumentAssocié[]): DocumentAssocié[] => {
  const liste = tableau(enregistrés);
  if (!liste) return défauts;
  return liste.filter(estObjet).map((document) => ({
    id: identifiant(document.id),
    intitulé: texte(document.intitulé, ''),
    statut: parmi(document.statut, statuts, ''),
    référence: texte(document.référence, ''),
    lien: texte(document.lien, ''),
  }));
};

const restaurePolitiquesPersonnalisées = (enregistrées: unknown): PolitiquePersonnalisée[] =>
  (tableau(enregistrées) ?? []).filter(estObjet).map((politique) => ({
    id: identifiant(politique.id),
    intitulé: texte(politique.intitulé, ''),
    règles: texte(politique.règles, ''),
  }));

const restaurePolitiques = (enregistrées: unknown, défauts: DonnéesPssi['objectifs']['politiques']) => {
  const politiques = estObjet(enregistrées) ? enregistrées : {};
  return Object.fromEntries(
    politiquesSécurité.map(({ id, règles }) => {
      const parDéfaut = défauts[id];
      const enregistrée = politiques[id];
      if (!estObjet(enregistrée)) return [id, parDéfaut];
      const retenues = tableau(enregistrée.règlesRetenues);
      const règlesValides =
        retenues?.length === règles.length && retenues.every((valeur) => typeof valeur === 'boolean');
      return [
        id,
        {
          règlesRetenues: règlesValides ? (retenues as boolean[]) : parDéfaut.règlesRetenues,
          précisions: texte(enregistrée.précisions, ''),
        },
      ];
    })
  );
};

const restaureSecteurs = (enregistrés: unknown): string[] =>
  (tableau(enregistrés) ?? []).filter(
    (secteur): secteur is string => typeof secteur === 'string' && libellésSecteursActivitéNis2.includes(secteur)
  );

const restaureÉtape = (valeur: unknown): NuméroÉtape =>
  typeof valeur === 'number' && Number.isInteger(valeur) && valeur >= 1 && valeur <= nombreÉtapes
    ? (valeur as NuméroÉtape)
    : 1;

const restaureDonnées = (brutes: Objet): DonnéesPssi => {
  const défauts = créeDonnéesInitiales();
  const section = (clé: string): Objet => (estObjet(brutes[clé]) ? brutes[clé] : {});
  const sous = (parent: Objet, clé: string): Objet => (estObjet(parent[clé]) ? parent[clé] : {});

  const organisation = section('organisation');
  const réglementations = sous(organisation, 'réglementations');
  const périmètre = section('périmètre');
  const gouvernance = section('gouvernance');
  const dirigeant = sous(gouvernance, 'dirigeant');
  const objectifs = section('objectifs');
  const exigences = section('exigences');
  const diffusion = section('diffusion');
  const revue = section('revue');
  const approbation = section('approbation');

  return {
    organisation: {
      nom: texte(organisation.nom, ''),
      secteurs: restaureSecteurs(organisation.secteurs),
      réglementations: {
        rgpd: booléen(réglementations.rgpd, défauts.organisation.réglementations.rgpd),
        nis2: parmi(réglementations.nis2, niveauxNis2, ''),
        dora: booléen(réglementations.dora, false),
        hds: booléen(réglementations.hds, false),
        référentielsÉtat: booléen(réglementations.référentielsÉtat, false),
        autre: texte(réglementations.autre, ''),
      },
    },
    périmètre: {
      entitésEtSites: texte(périmètre.entitésEtSites, ''),
      activitésCritiques: texte(périmètre.activitésCritiques, ''),
      exclusions: texte(périmètre.exclusions, ''),
    },
    gouvernance: {
      dirigeant: {
        fonction: texte(dirigeant.fonction, ''),
        nom: texte(dirigeant.nom, ''),
        responsabilités: texte(dirigeant.responsabilités, défauts.gouvernance.dirigeant.responsabilités),
        engagements: restaureÉlémentsCochables(dirigeant.engagements, défauts.gouvernance.dirigeant.engagements),
      },
      rôles: restaureRôles(gouvernance.rôles, défauts.gouvernance.rôles),
      pilotage: texte(gouvernance.pilotage, ''),
    },
    objectifs: {
      stratégie: texte(objectifs.stratégie, ''),
      objectifs: restaureÉlémentsCochables(objectifs.objectifs, défauts.objectifs.objectifs),
      politiques: restaurePolitiques(objectifs.politiques, défauts.objectifs.politiques),
      politiquesPersonnalisées: restaurePolitiquesPersonnalisées(objectifs.politiquesPersonnalisées),
    },
    exigences: {
      documents: restaureDocuments(exigences.documents, défauts.exigences.documents),
      exigencesSectorielles: texte(exigences.exigencesSectorielles, ''),
    },
    diffusion: {
      destinataires: texte(diffusion.destinataires, ''),
      moyens: texte(diffusion.moyens, ''),
      preuve: texte(diffusion.preuve, ''),
    },
    revue: {
      fréquence: parmi(revue.fréquence, fréquences, 'annuelle'),
      responsable: texte(revue.responsable, ''),
      événements: restaureÉlémentsCochables(revue.événements, défauts.revue.événements),
    },
    approbation: {
      version: texte(approbation.version, défauts.approbation.version),
      date: texte(approbation.date, ''),
      lieu: texte(approbation.lieu, ''),
    },
  };
};

export const versionBrouillon = 1;

/**
 * Reconstruit un brouillon à partir de ce qui a été lu dans le stockage, donnée non fiable : tout champ de type
 * inattendu reprend sa valeur par défaut. Renvoie `undefined` si l'enveloppe n'est pas exploitable.
 */
export const restaureBrouillon = (brut: unknown): Brouillon | undefined => {
  if (!estObjet(brut) || brut.version !== versionBrouillon || !estObjet(brut.données)) return undefined;
  return { données: restaureDonnées(brut.données), étape: restaureÉtape(brut.étape) };
};
