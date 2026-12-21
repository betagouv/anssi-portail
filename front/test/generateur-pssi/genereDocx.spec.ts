import { strFromU8, unzipSync } from 'fflate';
import { describe, expect, it } from 'vitest';

import { créeModèleDocument } from '@generateur-pssi/document/modeleDocument';
import { créeDocx, nomFichierDocx, typeMimeDocx } from '@generateur-pssi/docx/genereDocx';
import { créeDonnéesInitiales } from '@generateur-pssi/etat/donneesInitiales';
import type { DonnéesPssi } from '@generateur-pssi/etat/etatPssi.types';

const dateFixe = new Date('2026-03-09T10:20:30.456Z');

const données = (modifie?: (données: DonnéesPssi) => void) => {
  const résultat = créeDonnéesInitiales();
  modifie?.(résultat);
  return résultat;
};

const donnéesComplètes = () =>
  données((d) => {
    d.organisation.nom = 'Mairie de Lyon';
    d.périmètre.entitésEtSites = 'Hôtel de ville';
    d.périmètre.activitésCritiques = 'État civil';
    d.gouvernance.dirigeant.nom = 'Camille Martin';
    d.gouvernance.rôles.forEach((rôle) => (rôle.titulaire = 'Quelqu’un'));
    d.gouvernance.pilotage = 'Comité trimestriel';
    d.objectifs.stratégie = 'Protéger les usagers';
    d.objectifs.objectifs[0].coché = true;
    d.gouvernance.dirigeant.engagements[0].coché = true;
    d.diffusion = { destinataires: 'Tous', moyens: 'Intranet', preuve: 'Accusé de lecture' };
    d.revue.responsable = 'Le RSSI';
    d.approbation = { version: '2.0', date: '2026-03-09', lieu: 'Lyon' };
  });

const parties = (octets: Uint8Array) =>
  Object.fromEntries(Object.entries(unzipSync(octets)).map(([nom, contenu]) => [nom, strFromU8(contenu)]));

const documentXml = (d: DonnéesPssi) => parties(créeDocx(d, dateFixe))['word/document.xml'];

/** Contrôle minimal de la forme du XML : balises équilibrées, pas de `<` ni d'`&` isolés dans le texte. */
const problèmeDeForme = (xml: string): string | undefined => {
  const sansDéclaration = xml.replace(/^<\?xml[^>]*\?>/, '');
  const pile: string[] = [];
  let position = 0;
  for (const balise of sansDéclaration.matchAll(/<(\/?)([\w:.-]+)((?:[^<>"]|"[^"]*")*?)(\/?)>/g)) {
    const texteEntre = sansDéclaration.slice(position, balise.index);
    if (/[<>]/.test(texteEntre) || /&(?!(amp|lt|gt|quot|apos|#\d+);)/.test(texteEntre)) {
      return `texte invalide : ${texteEntre.slice(0, 40)}`;
    }
    position = balise.index + balise[0].length;
    const [, fermante, nom, , autoFermante] = balise;
    if (autoFermante) continue;
    if (fermante) {
      if (pile.pop() !== nom) return `balise fermante inattendue : ${nom}`;
    } else pile.push(nom);
  }
  if (position !== sansDéclaration.length) return 'contenu après la dernière balise';
  return pile.length > 0 ? `balises non fermées : ${pile.join(', ')}` : undefined;
};

const occurrences = (texte: string, motif: string) => texte.split(motif).length - 1;

describe('Le document Word de la PSSI', () => {
  describe('le fichier', () => {
    it('contient les parties d’un document Word, le fichier de types de contenu en premier', () => {
      const noms = Object.keys(unzipSync(créeDocx(données(), dateFixe)));

      expect(noms).toEqual([
        '[Content_Types].xml',
        '_rels/.rels',
        'word/_rels/document.xml.rels',
        'word/document.xml',
        'word/styles.xml',
        'word/numbering.xml',
        'word/footer1.xml',
        'docProps/core.xml',
      ]);
    });

    it('produit des parties XML bien formées, y compris avec des caractères spéciaux', () => {
      const spéciales = données((d) => {
        d.organisation.nom = 'R&D <Lab> "Nord" \u0001';
        d.périmètre.entitésEtSites = 'a < b & c > d\nligne 2';
      });

      [données(), donnéesComplètes(), spéciales].forEach((d) => {
        Object.entries(parties(créeDocx(d, dateFixe))).forEach(([nom, xml]) => {
          expect(problèmeDeForme(xml), nom).toBeUndefined();
        });
      });
    });

    it('est reproductible pour une même date', () => {
      expect(créeDocx(donnéesComplètes(), dateFixe)).toEqual(créeDocx(donnéesComplètes(), dateFixe));
    });

    it('déclare le type MIME d’un document Word', () => {
      expect(typeMimeDocx).toBe('application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    });
  });

  describe('le contenu', () => {
    it('reprend le titre et les sections du document', () => {
      const xml = documentXml(données());

      expect(xml).toContain('<w:pStyle w:val="Title"/>');
      expect(xml).toContain("Politique de sécurité des systèmes d'information");
      expect(occurrences(xml, '<w:pStyle w:val="Heading1"/>')).toBe(8);
      expect(xml).toContain('1. Objet et périmètre');
      expect(xml).toContain('8. Revue et diffusion');
    });

    it('met chaque élément de liste en puce', () => {
      const d = donnéesComplètes();
      const éléments = créeModèleDocument(d).blocs.flatMap((bloc) => (bloc.type === 'liste' ? bloc.éléments : []));

      expect(éléments.length).toBeGreaterThan(5);
      expect(occurrences(documentXml(d), '<w:pStyle w:val="ListParagraph"/><w:numPr>')).toBe(éléments.length);
    });

    it('signale les éléments à compléter en italique orange', () => {
      expect(documentXml(données())).toContain(
        '<w:rPr><w:i/><w:color w:val="B34000"/></w:rPr><w:t xml:space="preserve">[Nom de l\'entité]</w:t>'
      );
    });

    it('ne laisse aucun élément à compléter dans un document complet', () => {
      expect(documentXml(donnéesComplètes())).not.toContain('B34000');
    });

    it('échappe les caractères réservés du XML et retire les caractères de contrôle', () => {
      const xml = documentXml(données((d) => (d.organisation.nom = 'R&D <Lab> "Nord"\u0001')));

      expect(xml).toContain('R&amp;D &lt;Lab&gt; &quot;Nord&quot;');
      expect(xml).not.toContain('\u0001');
    });

    it('traduit les sauts de ligne en sauts de ligne Word', () => {
      const xml = documentXml(données((d) => (d.périmètre.entitésEtSites = 'Siège\nAgence')));

      expect(xml).toContain('Siège</w:t></w:r><w:r><w:br/></w:r><w:r><w:t xml:space="preserve">Agence');
    });

    it('répète la ligne d’en-tête de chaque tableau et distingue l’historique des révisions', () => {
      const xml = documentXml(donnéesComplètes());

      expect(occurrences(xml, '<w:tblHeader/>')).toBe(3);
      expect(occurrences(xml, 'w:fill="000091"')).toBe(6);
      expect(occurrences(xml, 'w:fill="EEEEEE"')).toBe(8);
      expect(xml).toContain('Création du document');
    });

    it('termine par le bloc de signature', () => {
      const xml = documentXml(donnéesComplètes());

      expect(xml.lastIndexOf('Fait à ')).toBeGreaterThan(xml.lastIndexOf('Revue et diffusion'));
      expect(xml).toContain('Fait à </w:t></w:r><w:r><w:t xml:space="preserve">Lyon');
      expect(xml).toContain('Signature');
    });
  });

  describe('le pied de page et les propriétés', () => {
    it('indique l’organisation, la version et le numéro de page', () => {
      const pied = parties(créeDocx(donnéesComplètes(), dateFixe))['word/footer1.xml'];

      expect(pied).toContain('PSSI – Mairie de Lyon – version 2.0 – page ');
      expect(pied).toContain('<w:instrText xml:space="preserve"> PAGE </w:instrText>');
    });

    it('omet l’organisation quand elle n’est pas renseignée', () => {
      const parts = parties(créeDocx(données(), dateFixe));

      expect(parts['word/footer1.xml']).toContain('PSSI – version 1.0 – page ');
      expect(parts['docProps/core.xml']).toContain('<dc:title>PSSI</dc:title>');
    });

    it('renseigne le titre, le créateur et la date de création', () => {
      const core = parties(créeDocx(donnéesComplètes(), dateFixe))['docProps/core.xml'];

      expect(core).toContain('<dc:title>PSSI – Mairie de Lyon</dc:title>');
      expect(core).toContain('<dc:creator>Mairie de Lyon</dc:creator>');
      expect(core).toContain('<dcterms:created xsi:type="dcterms:W3CDTF">2026-03-09T10:20:30Z</dcterms:created>');
    });
  });
});

describe('Le nom du fichier Word', () => {
  it.each([
    ['Mairie de Lyon', 'PSSI-mairie-de-lyon.docx'],
    ['  Établissement Saint-Étienne & Fils  ', 'PSSI-etablissement-saint-etienne-fils.docx'],
    ['Ça/va ?', 'PSSI-ca-va.docx'],
    ['', 'PSSI-organisation.docx'],
    ['***', 'PSSI-organisation.docx'],
  ])('transforme « %s » en %s', (nom, attendu) => {
    expect(nomFichierDocx(nom)).toBe(attendu);
  });
});
