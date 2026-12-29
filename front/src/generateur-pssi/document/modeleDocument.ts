import type { DonnéesPssi } from '../etat/etatPssi.types';
import { politiquesSécurité } from '../referentiels/politiques';
import { cibleTitulaireRôle, type CibleChamp } from './ciblesChamps';
import type { AncreSection, BlocPssi, DocumentPssi, Segment } from './document.types';
import {
  clésEngagementsParDéfaut,
  colonnesHistorique,
  formatteDate,
  formulationsEngagementsParDéfaut,
  fréquencesRévision,
  libelléHistoriqueCréation,
  libelléStatutDocument,
  minusculePremièreLettre,
  positionEngagementLégal,
  titreDocument,
} from './formulations';

const texte = (valeur: string): Segment => ({ type: 'texte', texte: valeur });
const gras = (valeur: string): Segment => ({ type: 'gras', texte: valeur });
const àCompléter = (libellé: string, cible: CibleChamp): Segment => ({ type: 'àCompléter', libellé, cible });
const saut: Segment = { type: 'saut' };

const estRenseigné = (valeur: string) => valeur.trim() !== '';

const lignes = (valeur: string): string[] =>
  valeur
    .split(/\r?\n/)
    .map((ligne) => ligne.trim())
    .filter((ligne) => ligne !== '');

/** Texte saisi sur plusieurs lignes : chaque saut de ligne devient un saut dans le document. */
const multiligne = (valeur: string): Segment[] =>
  valeur
    .trim()
    .split(/\r?\n/)
    .flatMap((ligne, index): Segment[] => (index === 0 ? [texte(ligne)] : [saut, texte(ligne)]));

const champOuÀCompléter = (valeur: string, libellé: string, cible: CibleChamp): Segment[] =>
  estRenseigné(valeur) ? multiligne(valeur) : [àCompléter(libellé, cible)];

const joint = (parties: Segment[][], séparateur: string): Segment[] =>
  parties.flatMap((partie, index) => (index === 0 ? partie : [texte(séparateur), ...partie]));

const titre = (niveau: 1 | 2 | 3, valeur: string, ancre?: AncreSection): BlocPssi => ({
  type: 'titre',
  niveau,
  segments: [texte(valeur)],
  ancre,
});

const paragraphe = (...segments: Segment[]): BlocPssi => ({ type: 'paragraphe', segments });

const liste = (éléments: Segment[][]): BlocPssi => ({ type: 'liste', éléments });

export const créeModèleDocument = ({
  organisation,
  périmètre,
  gouvernance,
  objectifs,
  exigences,
  diffusion,
  revue,
  approbation,
}: DonnéesPssi): DocumentPssi => {
  const nomOrganisation: Segment = estRenseigné(organisation.nom)
    ? texte(organisation.nom.trim())
    : àCompléter("Nom de l'entité", 'nomOrganisation');
  const secteurs = organisation.secteurs.join(', ');

  const dirigeant: Segment[] = [
    estRenseigné(gouvernance.dirigeant.nom)
      ? texte(gouvernance.dirigeant.nom.trim())
      : àCompléter('Nom du dirigeant', 'nomDirigeant'),
    ...(estRenseigné(gouvernance.dirigeant.fonction) ? [texte(`, ${gouvernance.dirigeant.fonction.trim()}`)] : []),
  ];

  const { réglementations } = organisation;
  const textesNis2 = { importante: 'entité importante', essentielle: 'entité essentielle' } as const;
  const lois: Segment[][] = [
    ...(réglementations.rgpd
      ? [[texte('le Règlement général sur la protection des données (RGPD) et la loi Informatique et Libertés')]]
      : []),
    ...(réglementations.nis2
      ? [
          [
            texte('la directive (UE) 2022/2555 dite « NIS 2 » et sa transposition nationale, '),
            nomOrganisation,
            texte(` étant qualifiée d'${textesNis2[réglementations.nis2]}`),
          ],
        ]
      : []),
    ...(réglementations.dora ? [[texte('le règlement (UE) 2022/2554 dit « DORA »')]] : []),
    ...(réglementations.hds
      ? [[texte("les exigences relatives à l'hébergement des données de santé (HDS) et les référentiels de la santé")]]
      : []),
    ...(réglementations.référentielsÉtat
      ? [[texte("les référentiels de l'État applicables (RGS, SecNumCloud, PGSSI-S)")]]
      : []),
  ];

  const engagements = gouvernance.dirigeant.engagements.flatMap(({ texte: libellé, coché, personnalisé }, index) => {
    if (!coché) return [];
    const clé = personnalisé ? undefined : clésEngagementsParDéfaut[index];
    if (!clé) return [[texte(libellé)]];
    const formulation = texte(formulationsEngagementsParDéfaut[clé]);
    if (clé !== 'légal' || lois.length === 0) return [[formulation]];
    return [[formulation, texte(', en particulier '), ...joint(lois, ' ; ')]];
  });
  const engagementLégalCoché = gouvernance.dirigeant.engagements[positionEngagementLégal]?.coché ?? false;

  const objectifsRetenus = objectifs.objectifs
    .filter(({ coché }) => coché)
    .map(({ texte: libellé }) => [texte(libellé)]);

  const politiques = [
    ...politiquesSécurité.map(({ id, titre: intitulé, règles }) => ({
      intitulé,
      règles: règles.filter((_, index) => objectifs.politiques[id]?.règlesRetenues[index]),
      précisions: objectifs.politiques[id]?.précisions ?? '',
    })),
    ...objectifs.politiquesPersonnalisées
      .filter(({ intitulé, règles }) => estRenseigné(intitulé) && lignes(règles).length > 0)
      .map(({ intitulé, règles }) => ({ intitulé: intitulé.trim(), règles: lignes(règles), précisions: '' })),
  ].filter(({ règles, précisions }) => règles.length > 0 || estRenseigné(précisions));

  const déclencheurs = revue.événements
    .filter(({ coché }) => coché)
    .map(({ texte: libellé, personnalisé }) => (personnalisé ? libellé : minusculePremièreLettre(libellé)));

  const documents = exigences.documents.filter(({ intitulé, statut }) => estRenseigné(intitulé) && statut !== 'na');

  const version = approbation.version.trim() || '1.0';

  const blocs: BlocPssi[] = [
    titre(1, titreDocument),
    {
      type: 'paragraphe',
      variante: 'meta',
      segments: [
        nomOrganisation,
        texte(` · Version ${version}`),
        ...(approbation.date ? [texte(` · Approuvée le ${formatteDate(approbation.date)}`)] : []),
      ],
    },
    titre(3, 'Historique des révisions'),
    paragraphe(
      texte(
        'Après toute modification de la PSSI, il est recommandé d’ajouter une nouvelle version à cet historique, en précisant la date, les changements apportés et les personnes ayant participé à sa validation.'
      )
    ),
    {
      type: 'tableau',
      variante: 'cartouche',
      colonnes: colonnesHistorique,
      lignes: [[[texte(version)], [], [texte(libelléHistoriqueCréation)], [], [], []]],
    },

    titre(2, '1. Objet et périmètre', 'perimetre'),
    paragraphe(
      texte(
        "La présente PSSI regroupe l'ensemble des éléments stratégiques, des directives, procédures, codes de conduite, règles organisationnelles et techniques ayant pour objet la sécurité numérique de "
      ),
      nomOrganisation,
      texte('.'),
      ...(secteurs ? [texte(` Elle intervient dans le(s) secteur(s) suivant(s) : ${secteurs}.`)] : [])
    ),
    titre(3, 'Entités et sites couverts'),
    paragraphe(...champOuÀCompléter(périmètre.entitésEtSites, 'Entités et sites à préciser', 'entitésEtSites')),
    titre(3, 'Activités critiques'),
    paragraphe(
      ...champOuÀCompléter(périmètre.activitésCritiques, 'Activités critiques à préciser', 'activitésCritiques')
    ),
    ...(estRenseigné(périmètre.exclusions)
      ? [titre(3, 'Exclusions'), paragraphe(...multiligne(périmètre.exclusions))]
      : []),

    titre(2, '2. Gouvernance de la sécurité numérique', 'gouvernance'),
    paragraphe(texte('Les rôles et responsabilités du personnel interne et externe sont définis comme suit.')),
    {
      type: 'tableau',
      colonnes: ['Rôle', 'Titulaire', 'Interne / externe', 'Responsabilités'],
      lignes: [
        [
          [texte('Dirigeant exécutif')],
          estRenseigné(gouvernance.dirigeant.nom)
            ? [texte(gouvernance.dirigeant.nom.trim())]
            : [àCompléter('à désigner', 'nomDirigeant')],
          [texte('Interne')],
          multiligne(gouvernance.dirigeant.responsabilités),
        ],
        ...gouvernance.rôles
          .filter(({ intitulé }) => estRenseigné(intitulé))
          .map((rôle) => [
            [texte(rôle.intitulé.trim())],
            estRenseigné(rôle.titulaire)
              ? [texte(rôle.titulaire.trim())]
              : [àCompléter('à désigner', cibleTitulaireRôle(rôle.id))],
            [texte(rôle.nature === 'externe' ? 'Externe' : 'Interne')],
            estRenseigné(rôle.responsabilités) ? multiligne(rôle.responsabilités) : [],
          ]),
      ],
    },
    titre(3, 'Instances de pilotage'),
    paragraphe(...champOuÀCompléter(gouvernance.pilotage, 'Instances de pilotage à préciser', 'pilotage')),

    titre(2, '3. Orientations et objectifs stratégiques', 'objectifs'),
    paragraphe(...champOuÀCompléter(objectifs.stratégie, 'Stratégie globale de l’entité à préciser', 'stratégie')),
    titre(3, 'Objectifs stratégiques'),
    paragraphe(
      texte('Ces objectifs sont définis en cohérence avec la stratégie globale de '),
      nomOrganisation,
      texte('. Ils traduisent les priorités retenues pour la mise en place des mesures de sécurité numérique.')
    ),
    objectifsRetenus.length > 0
      ? liste(objectifsRetenus)
      : paragraphe(àCompléter('Aucun objectif sélectionné', 'aucunObjectif')),

    titre(2, '4. Engagements du dirigeant exécutif'),
    paragraphe(
      ...dirigeant,
      texte(', en sa qualité de dirigeant exécutif de '),
      nomOrganisation,
      texte(", s'engage à :")
    ),
    engagements.length > 0 ? liste(engagements) : paragraphe(àCompléter('Aucun engagement coché', 'aucunEngagement')),
    ...(!engagementLégalCoché && lois.length > 0
      ? [paragraphe(texte('Cadre légal et réglementaire applicable : '), ...joint(lois, ' ; '), texte('.'))]
      : []),
    ...(estRenseigné(réglementations.autre)
      ? [paragraphe(texte('Autres obligations : '), ...multiligne(réglementations.autre))]
      : []),

    titre(2, '5. Politique de sécurité'),
    ...(politiques.length > 0
      ? politiques.flatMap(({ intitulé, règles, précisions }): BlocPssi[] => [
          titre(3, intitulé),
          ...(règles.length > 0 ? [liste(règles.map((règle) => [texte(règle)]))] : []),
          ...(estRenseigné(précisions) ? [paragraphe(...multiligne(précisions))] : []),
        ])
      : [paragraphe(àCompléter('Aucune règle retenue', 'aucuneRègle'))]),

    titre(2, '6. Spécificités sectorielles', 'exigences'),
    paragraphe(
      ...(estRenseigné(exigences.exigencesSectorielles)
        ? multiligne(exigences.exigencesSectorielles)
        : secteurs
          ? [àCompléter(`Exigences propres aux secteurs ${secteurs} à préciser`, 'exigencesSectorielles')]
          : [texte("Aucune exigence sectorielle particulière n'est identifiée à ce jour.")])
    ),

    titre(2, '7. Documents associés'),
    paragraphe(
      texte("La présente politique est complétée par les documents suivants, qui en précisent l'application.")
    ),
    {
      type: 'tableau',
      colonnes: ['Document', 'Statut', 'Référence', 'Lien ou emplacement'],
      lignes: documents.map((document) => [
        [texte(document.intitulé.trim())],
        [texte(libelléStatutDocument(document.statut))],
        estRenseigné(document.référence) ? [texte(document.référence.trim())] : [],
        estRenseigné(document.lien) ? [texte(document.lien.trim())] : [],
      ]),
    },

    titre(2, '8. Revue et diffusion', 'revue'),
    titre(3, 'Revue'),
    paragraphe(
      texte(`La présente politique est revue ${fréquencesRévision[revue.fréquence]} sous la responsabilité de `),
      ...(estRenseigné(revue.responsable)
        ? [texte(revue.responsable.trim())]
        : [àCompléter('responsable de la revue', 'responsableRevue')]),
      texte(déclencheurs.length > 0 ? `, ainsi qu'en cas de : ${déclencheurs.join(', ')}.` : '.')
    ),
    titre(3, 'Diffusion'),
    paragraphe(
      texte(
        'La présente politique est portée à la connaissance de toutes les personnes concernées, internes comme externes, selon les modalités suivantes.'
      )
    ),
    liste([
      [
        gras('Destinataires :'),
        texte(' '),
        ...champOuÀCompléter(diffusion.destinataires, 'Destinataires à préciser', 'destinataires'),
      ],
      [
        gras('Moyens de diffusion :'),
        texte(' '),
        ...champOuÀCompléter(diffusion.moyens, 'Moyens de diffusion à préciser', 'moyens'),
      ],
      [
        gras('Preuve de prise de connaissance :'),
        texte(' '),
        ...champOuÀCompléter(diffusion.preuve, 'Preuve de prise de connaissance à préciser', 'preuve'),
      ],
    ]),
    {
      type: 'signature',
      lieuEtDate: [
        texte('Fait à '),
        ...(estRenseigné(approbation.lieu) ? [texte(approbation.lieu.trim())] : [àCompléter('lieu', 'lieu')]),
        texte(', le '),
        ...(approbation.date ? [texte(formatteDate(approbation.date))] : [àCompléter('date', 'date')]),
      ],
      signataire: [...dirigeant, saut, saut, texte('Signature')],
    },
  ];

  return { blocs };
};
