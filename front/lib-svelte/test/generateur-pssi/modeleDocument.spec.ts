import { describe, expect, it } from 'vitest';

import { résousCible, toutesLesCiblesFixes, type CibleChamp } from '@generateur-pssi/document/ciblesChamps';
import type { BlocPssi, Segment } from '@generateur-pssi/document/document.types';
import { créeModèleDocument } from '@generateur-pssi/document/modeleDocument';
import { créeDonnéesInitiales } from '@generateur-pssi/etat/donneesInitiales';
import type { DonnéesPssi } from '@generateur-pssi/etat/etatPssi.types';

const texteDe = (segments: Segment[]): string =>
  segments
    .map((segment) => {
      switch (segment.type) {
        case 'texte':
        case 'gras':
          return segment.texte;
        case 'saut':
          return '\n';
        case 'àCompléter':
          return `[${segment.libellé}]`;
      }
    })
    .join('');

const texteDuBloc = (bloc: BlocPssi): string => {
  switch (bloc.type) {
    case 'titre':
    case 'paragraphe':
      return texteDe(bloc.segments);
    case 'liste':
      return bloc.éléments.map(texteDe).join('\n');
    case 'tableau':
      return bloc.lignes.map((ligne) => ligne.map(texteDe).join(' | ')).join('\n');
    case 'signature':
      return `${texteDe(bloc.lieuEtDate)} / ${texteDe(bloc.signataire)}`;
  }
};

const segmentsDuBloc = (bloc: BlocPssi): Segment[] => {
  switch (bloc.type) {
    case 'titre':
    case 'paragraphe':
      return bloc.segments;
    case 'liste':
      return bloc.éléments.flat();
    case 'tableau':
      return bloc.lignes.flat(2);
    case 'signature':
      return [...bloc.lieuEtDate, ...bloc.signataire];
  }
};

const modèle = (modifie?: (données: DonnéesPssi) => void) => {
  const données = créeDonnéesInitiales();
  modifie?.(données);
  return créeModèleDocument(données).blocs;
};

const titres = (blocs: BlocPssi[]) => blocs.flatMap((bloc) => (bloc.type === 'titre' ? [texteDe(bloc.segments)] : []));

/** Texte des blocs situés entre deux titres de niveau 2 ou 3, titre inclus. */
const sous = (blocs: BlocPssi[], intitulé: string): BlocPssi[] => {
  const début = blocs.findIndex((bloc) => bloc.type === 'titre' && texteDe(bloc.segments) === intitulé);
  expect(début, `titre « ${intitulé} » introuvable`).toBeGreaterThanOrEqual(0);
  const fin = blocs.findIndex((bloc, index) => index > début && bloc.type === 'titre');
  return blocs.slice(début + 1, fin === -1 ? undefined : fin);
};

const élémentsÀCompléter = (blocs: BlocPssi[]) =>
  blocs.flatMap(segmentsDuBloc).flatMap((segment) => (segment.type === 'àCompléter' ? [segment] : []));

describe('Le modèle du document de PSSI', () => {
  describe('pour un formulaire vide', () => {
    const blocs = modèle();

    it('contient les sections du document, dans l’ordre', () => {
      expect(titres(blocs).filter((titre) => /^\d\./.test(titre))).toEqual([
        '1. Objet et périmètre',
        '2. Gouvernance de la sécurité numérique',
        '3. Orientations et objectifs stratégiques',
        '4. Engagements du dirigeant exécutif',
        '5. Politique de sécurité',
        '6. Spécificités sectorielles',
        '7. Documents associés',
        '8. Revue et diffusion',
      ]);
    });

    it('signale chaque information manquante comme un élément à compléter', () => {
      const données = créeDonnéesInitiales();
      const cibles = new Set(élémentsÀCompléter(créeModèleDocument(données).blocs).map(({ cible }) => cible));
      const rôlesSansTitulaire = données.gouvernance.rôles
        .filter(({ titulaire }) => titulaire === '')
        .map(({ id }) => `titulaireRôle:${id}`);

      expect([...cibles].sort()).toEqual(
        [
          'nomOrganisation',
          'nomDirigeant',
          'entitésEtSites',
          'activitésCritiques',
          'pilotage',
          'stratégie',
          'aucunObjectif',
          'aucunEngagement',
          'destinataires',
          'moyens',
          'preuve',
          'responsableRevue',
          'lieu',
          'date',
          ...rôlesSansTitulaire,
        ].sort()
      );
    });

    it('retient toutes les règles des politiques proposées par défaut', () => {
      expect(titres(blocs)).toContain('Sauvegardes et continuité');
      expect(élémentsÀCompléter(blocs).map(({ cible }) => cible)).not.toContain('aucuneRègle');
    });

    it('indique qu’aucune exigence sectorielle n’est identifiée quand aucun secteur n’est choisi', () => {
      expect(texteDuBloc(sous(blocs, '6. Spécificités sectorielles')[0])).toBe(
        "Aucune exigence sectorielle particulière n'est identifiée à ce jour."
      );
    });

    it('ne comporte ni exclusions ni autres obligations', () => {
      expect(titres(blocs)).not.toContain('Exclusions');
      expect(blocs.map(texteDuBloc).join('\n')).not.toContain('Autres obligations');
    });
  });

  describe('l’en-tête', () => {
    it('affiche la version et la date d’approbation', () => {
      const blocs = modèle((données) => {
        données.organisation.nom = 'Mairie de Lyon';
        données.approbation = { version: '2.1', date: '2026-03-09', lieu: 'Lyon' };
      });

      expect(texteDuBloc(blocs[1])).toBe('Mairie de Lyon · Version 2.1 · Approuvée le 09/03/2026');
    });

    it('prend la version 1.0 quand elle est vide et n’affiche pas de date d’approbation', () => {
      const blocs = modèle((données) => {
        données.organisation.nom = 'Mairie de Lyon';
        données.approbation.version = ' ';
      });

      expect(texteDuBloc(blocs[1])).toBe('Mairie de Lyon · Version 1.0');
    });

    it('contient une ligne d’historique des révisions pour la création du document', () => {
      const historique = modèle((données) => (données.approbation.version = '3.0')).find(
        (bloc) => bloc.type === 'tableau' && bloc.variante === 'cartouche'
      );

      expect(historique).toMatchObject({
        colonnes: ['Version', 'Date', 'Nature des modifications', 'Rédacteur', 'Vérificateur', 'Approbateur'],
      });
      expect(historique && texteDuBloc(historique)).toBe('3.0 |  | Création du document |  |  | ');
    });
  });

  describe('le périmètre', () => {
    it('reprend les secteurs, les entités, les activités critiques et les exclusions', () => {
      const blocs = modèle((données) => {
        données.organisation.secteurs = ['Santé', 'Énergie'];
        données.périmètre = {
          entitésEtSites: 'Siège\nAgence de Nantes',
          activitésCritiques: 'Paie',
          exclusions: 'Sites de production',
        };
      });

      expect(texteDuBloc(sous(blocs, '1. Objet et périmètre')[0])).toContain(
        'Elle intervient dans le(s) secteur(s) suivant(s) : Santé, Énergie.'
      );
      expect(texteDuBloc(sous(blocs, 'Entités et sites couverts')[0])).toBe('Siège\nAgence de Nantes');
      expect(texteDuBloc(sous(blocs, 'Activités critiques')[0])).toBe('Paie');
      expect(texteDuBloc(sous(blocs, 'Exclusions')[0])).toBe('Sites de production');
    });
  });

  describe('la gouvernance', () => {
    it('place le dirigeant en première ligne du tableau des rôles', () => {
      const blocs = modèle((données) => {
        données.gouvernance.dirigeant.nom = 'Camille Martin';
        données.gouvernance.dirigeant.responsabilités = 'Approuve la PSSI';
      });
      const tableau = sous(blocs, '2. Gouvernance de la sécurité numérique')[1];

      expect(texteDuBloc(tableau).split('\n')[0]).toBe(
        'Dirigeant exécutif | Camille Martin | Interne | Approuve la PSSI'
      );
    });

    it('exclut les rôles sans intitulé et distingue les rôles externes', () => {
      const blocs = modèle((données) => {
        données.gouvernance.rôles = [
          { id: 'a', intitulé: 'RSSI', titulaire: 'Léa', nature: 'interne', responsabilités: 'Pilote' },
          { id: 'b', intitulé: '  ', titulaire: 'Personne', nature: 'interne', responsabilités: '' },
          { id: 'c', intitulé: 'Infogéreur', titulaire: '', nature: 'externe', responsabilités: 'Exploite' },
        ];
      });
      const lignes = texteDuBloc(sous(blocs, '2. Gouvernance de la sécurité numérique')[1]).split('\n');

      expect(lignes).toEqual([
        'Dirigeant exécutif | [à désigner] | Interne | ' +
          'Responsable en dernier ressort de la sécurité numérique. Approuve la PSSI, alloue les moyens, arbitre les risques résiduels.',
        'RSSI | Léa | Interne | Pilote',
        'Infogéreur | [à désigner] | Externe | Exploite',
      ]);
      expect(élémentsÀCompléter(blocs).map(({ cible }) => cible)).toContain('titulaireRôle:c');
      expect(élémentsÀCompléter(blocs).map(({ cible }) => cible)).not.toContain('titulaireRôle:b');
    });
  });

  describe('les orientations et objectifs', () => {
    it('liste les objectifs cochés', () => {
      const blocs = modèle((données) => {
        données.objectifs.objectifs[0].coché = true;
        données.objectifs.objectifs[2].coché = true;
        données.objectifs.objectifs.push({ texte: 'Objectif maison', coché: true, personnalisé: true });
      });
      const liste = sous(blocs, 'Objectifs stratégiques')[1];

      expect(liste.type).toBe('liste');
      expect(texteDuBloc(liste).split('\n')).toHaveLength(3);
      expect(texteDuBloc(liste)).toContain('Objectif maison');
    });
  });

  describe('les engagements du dirigeant', () => {
    it('formule les engagements par défaut à la troisième personne', () => {
      const blocs = modèle((données) => {
        données.gouvernance.dirigeant.nom = 'Camille Martin';
        données.gouvernance.dirigeant.fonction = 'Maire';
        données.organisation.nom = 'Mairie';
        données.gouvernance.dirigeant.engagements.forEach((engagement) => (engagement.coché = true));
        données.gouvernance.dirigeant.engagements.push({
          texte: 'Parler cyber en comité',
          coché: true,
          personnalisé: true,
        });
      });
      const section = sous(blocs, '4. Engagements du dirigeant exécutif');

      expect(texteDuBloc(section[0])).toBe(
        "Camille Martin, Maire, en sa qualité de dirigeant exécutif de Mairie, s'engage à :"
      );
      expect(texteDuBloc(section[1]).split('\n')).toEqual([
        "assurer la sécurité numérique des systèmes d'information dont il est responsable et allouer les moyens humains, financiers et techniques nécessaires",
        'respecter les exigences légales et réglementaires applicables, en particulier le Règlement général sur la protection des données (RGPD) et la loi Informatique et Libertés',
        'faire vivre la présente politique en la revoyant au moins une fois par an et après tout incident ou changement majeur',
        "appliquer lui-même les règles de sécurité et s'assurer qu'elles sont connues de tous",
        'Parler cyber en comité',
      ]);
    });

    it('cite les réglementations de l’organisation dans l’engagement légal', () => {
      const blocs = modèle((données) => {
        données.organisation.nom = 'Mairie';
        données.organisation.réglementations = {
          rgpd: false,
          nis2: 'essentielle',
          dora: true,
          hds: true,
          référentielsÉtat: true,
          autre: '',
        };
        données.gouvernance.dirigeant.engagements[1].coché = true;
      });
      const engagement = texteDuBloc(sous(blocs, '4. Engagements du dirigeant exécutif')[1]);

      expect(engagement).toContain(
        "la directive (UE) 2022/2555 dite « NIS 2 » et sa transposition nationale, Mairie étant qualifiée d'entité essentielle ; " +
          'le règlement (UE) 2022/2554 dit « DORA » ; '
      );
      expect(engagement).toContain("les référentiels de l'État applicables (RGS, SecNumCloud, PGSSI-S)");
    });

    it('présente le cadre légal dans un paragraphe quand l’engagement légal n’est pas coché', () => {
      const blocs = modèle((données) => {
        données.gouvernance.dirigeant.engagements[0].coché = true;
        données.organisation.réglementations.dora = true;
      });
      const textes = sous(blocs, '4. Engagements du dirigeant exécutif').map(texteDuBloc);

      expect(textes.at(-1)).toBe(
        'Cadre légal et réglementaire applicable : le Règlement général sur la protection des données (RGPD) et la loi Informatique et Libertés ; le règlement (UE) 2022/2554 dit « DORA ».'
      );
    });

    it('reprend les autres obligations saisies', () => {
      const blocs = modèle((données) => (données.organisation.réglementations.autre = 'ISO 27001'));

      expect(blocs.map(texteDuBloc)).toContain('Autres obligations : ISO 27001');
    });
  });

  describe('la politique de sécurité', () => {
    it('exclut les règles décochées et les politiques sans règle ni précision', () => {
      const blocs = modèle((données) => {
        données.objectifs.politiques.backup.règlesRetenues = [true, false, false];
        données.objectifs.politiques.access.règlesRetenues = données.objectifs.politiques.access.règlesRetenues.map(
          () => false
        );
      });
      const section = blocs.slice(blocs.findIndex((bloc) => texteDuBloc(bloc) === '5. Politique de sécurité'));

      expect(texteDuBloc(section[2]).split('\n')).toHaveLength(1);
      expect(titres(blocs)).not.toContain('Contrôle des accès physique et logique');
    });

    it('conserve une politique sans règle cochée mais avec des précisions', () => {
      const blocs = modèle((données) => {
        données.objectifs.politiques.access.règlesRetenues = données.objectifs.politiques.access.règlesRetenues.map(
          () => false
        );
        données.objectifs.politiques.access.précisions = 'Badge obligatoire';
      });

      expect(texteDuBloc(sous(blocs, 'Contrôle des accès physique et logique')[0])).toBe('Badge obligatoire');
    });

    it('reprend les politiques personnalisées qui ont un intitulé et au moins une règle', () => {
      const blocs = modèle((données) => {
        données.objectifs.politiquesPersonnalisées = [
          { id: 'p1', intitulé: 'Télétravail', règles: 'VPN obligatoire\n\n  Poste verrouillé  ' },
          { id: 'p2', intitulé: 'Sans règle', règles: ' ' },
          { id: 'p3', intitulé: '', règles: 'Règle orpheline' },
        ];
      });

      expect(texteDuBloc(sous(blocs, 'Télétravail')[0])).toBe('VPN obligatoire\nPoste verrouillé');
      expect(titres(blocs)).not.toContain('Sans règle');
      expect(blocs.map(texteDuBloc).join('\n')).not.toContain('Règle orpheline');
    });

    it('signale quand aucune règle n’est retenue', () => {
      const blocs = modèle((données) => {
        Object.values(données.objectifs.politiques).forEach((politique) => {
          politique.règlesRetenues = politique.règlesRetenues.map(() => false);
        });
      });

      expect(élémentsÀCompléter(blocs).map(({ cible }) => cible)).toContain('aucuneRègle');
    });
  });

  describe('les spécificités sectorielles', () => {
    it('invite à préciser les exigences quand des secteurs sont choisis', () => {
      const blocs = modèle((données) => (données.organisation.secteurs = ['Santé']));

      expect(texteDuBloc(sous(blocs, '6. Spécificités sectorielles')[0])).toBe(
        '[Exigences propres aux secteurs Santé à préciser]'
      );
      expect(élémentsÀCompléter(blocs).map(({ cible }) => cible)).toContain('exigencesSectorielles');
    });

    it('reprend les exigences saisies', () => {
      const blocs = modèle((données) => {
        données.organisation.secteurs = ['Santé'];
        données.exigences.exigencesSectorielles = 'HDS\nPGSSI-S';
      });

      expect(texteDuBloc(sous(blocs, '6. Spécificités sectorielles')[0])).toBe('HDS\nPGSSI-S');
    });
  });

  describe('les documents associés', () => {
    it('exclut les documents non applicables et sans intitulé, et traduit les statuts', () => {
      const blocs = modèle((données) => {
        données.exigences.documents = [
          { id: 'a', intitulé: 'Charte', statut: 'existant', référence: 'CH-01', lien: 'https://exemple.fr' },
          { id: 'b', intitulé: 'Plan de crise', statut: 'na', référence: '', lien: '' },
          { id: 'c', intitulé: '', statut: 'existant', référence: '', lien: '' },
          { id: 'd', intitulé: 'PCA', statut: '', référence: '', lien: '' },
        ];
      });
      const tableau = sous(blocs, '7. Documents associés')[1];

      expect(texteDuBloc(tableau).split('\n')).toEqual([
        'Charte | Existant | CH-01 | https://exemple.fr',
        'PCA | À préciser |  | ',
      ]);
    });
  });

  describe('la revue et la diffusion', () => {
    it('formule la fréquence, le responsable et les déclencheurs de révision', () => {
      const blocs = modèle((données) => {
        données.revue.fréquence = 'trimestrielle';
        données.revue.responsable = 'Le RSSI';
        données.revue.événements.push({ texte: 'Fusion avec une autre entité', coché: true, personnalisé: true });
      });

      expect(texteDuBloc(sous(blocs, 'Revue')[0])).toBe(
        "La présente politique est revue chaque trimestre sous la responsabilité de Le RSSI, ainsi qu'en cas de : " +
          "incident de sécurité significatif, changement majeur de l'organisation ou du système d'information, " +
          'évolution réglementaire ou contractuelle, Fusion avec une autre entité.'
      );
    });

    it('termine la phrase sans déclencheur quand aucun n’est coché', () => {
      const blocs = modèle((données) => {
        données.revue.événements.forEach((événement) => (événement.coché = false));
        données.revue.responsable = 'Le RSSI';
      });

      expect(texteDuBloc(sous(blocs, 'Revue')[0])).toBe(
        'La présente politique est revue au moins une fois par an sous la responsabilité de Le RSSI.'
      );
    });

    it('détaille les modalités de diffusion', () => {
      const blocs = modèle((données) => {
        données.diffusion = { destinataires: 'Tout le personnel', moyens: 'Intranet', preuve: '' };
      });

      expect(texteDuBloc(sous(blocs, 'Diffusion')[1]).split('\n')).toEqual([
        'Destinataires : Tout le personnel',
        'Moyens de diffusion : Intranet',
        'Preuve de prise de connaissance : [Preuve de prise de connaissance à préciser]',
      ]);
    });

    it('termine par le bloc de signature', () => {
      const blocs = modèle((données) => {
        données.gouvernance.dirigeant.nom = 'Camille Martin';
        données.approbation = { version: '1.0', date: '2026-03-09', lieu: 'Lyon' };
      });

      expect(texteDuBloc(blocs.at(-1)!)).toBe('Fait à Lyon, le 09/03/2026 / Camille Martin\n\nSignature');
    });
  });
});

describe('Les cibles des éléments à compléter', () => {
  it('désignent chacune un champ du formulaire et une étape comprise entre 1 et 5', () => {
    const cibles: CibleChamp[] = [...toutesLesCiblesFixes, 'titulaireRôle:abc'];

    cibles.forEach((cible) => {
      const { id, étape } = résousCible(cible);

      expect(id).not.toBe('');
      expect([1, 2, 3, 4, 5]).toContain(étape);
    });
  });

  it('désignent le champ du titulaire du rôle concerné', () => {
    expect(résousCible('titulaireRôle:abc')).toEqual({ id: 'role-abc-titulaire', étape: 2 });
  });

  it('couvrent toutes les cibles produites par un document vide', () => {
    élémentsÀCompléter(modèle()).forEach(({ cible }) => {
      expect(résousCible(cible).id).toBeTruthy();
    });
  });
});
