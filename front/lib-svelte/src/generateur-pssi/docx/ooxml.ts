import type { BlocPssi, Segment } from '../document/document.types';
import { couleursDocx, largeurUtileDocx } from './partiesDocx';

/** Retire les caractères de contrôle interdits en XML 1.0, puis échappe les caractères réservés. */
// eslint-disable-next-line no-control-regex
const caractèresInterdits = /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g;

export const échappeXml = (texte: string): string =>
  texte
    .replace(caractèresInterdits, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

type MiseEnForme = { gras?: boolean; italique?: boolean; couleur?: string };

/** Les éléments de `w:rPr` suivent l'ordre du schéma : gras, italique, couleur. */
const propriétésDeRun = ({ gras, italique, couleur }: MiseEnForme): string => {
  const propriétés =
    (gras ? '<w:b/>' : '') + (italique ? '<w:i/>' : '') + (couleur ? `<w:color w:val="${couleur}"/>` : '');
  return propriétés ? `<w:rPr>${propriétés}</w:rPr>` : '';
};

const run = (texte: string, miseEnForme: MiseEnForme = {}) =>
  `<w:r>${propriétésDeRun(miseEnForme)}<w:t xml:space="preserve">${échappeXml(texte)}</w:t></w:r>`;

const runs = (segments: Segment[], base: MiseEnForme = {}): string =>
  segments
    .map((segment) => {
      switch (segment.type) {
        case 'texte':
          return run(segment.texte, base);
        case 'gras':
          return run(segment.texte, { ...base, gras: true });
        case 'saut':
          return '<w:r><w:br/></w:r>';
        case 'àCompléter':
          return run(`[${segment.libellé}]`, { ...base, italique: true, couleur: couleursDocx.àCompléter });
      }
    })
    .join('');

type OptionsParagraphe = { style?: string; puce?: boolean; miseEnForme?: MiseEnForme; propriétés?: string };

const paragraphe = (segments: Segment[], { style, puce, miseEnForme, propriétés = '' }: OptionsParagraphe = {}) =>
  '<w:p><w:pPr>' +
  (style ? `<w:pStyle w:val="${style}"/>` : '') +
  (puce ? '<w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr>' : '') +
  propriétés +
  `</w:pPr>${runs(segments, miseEnForme)}</w:p>`;

const paragrapheVide = (propriétés = '') => `<w:p><w:pPr>${propriétés}</w:pPr></w:p>`;

const largeursColonnes = (nombreColonnes: number): number[] => {
  if (nombreColonnes === 6) return [900, 1150, 3110, 1400, 1400, 1400];
  if (nombreColonnes === 4) return [2000, 1900, 1300, 4160];
  return Array<number>(nombreColonnes).fill(Math.floor(largeurUtileDocx / nombreColonnes));
};

const bordure = (côté: string) => `<w:${côté} w:val="single" w:sz="4" w:color="${couleursDocx.bordure}"/>`;

const cellule = (largeur: number, contenu: string, fond?: string) =>
  `<w:tc><w:tcPr><w:tcW w:w="${largeur}" w:type="dxa"/>` +
  (fond ? `<w:shd w:val="clear" w:color="auto" w:fill="${fond}"/>` : '') +
  `</w:tcPr>${contenu}</w:tc>`;

const ligne = (cellules: string, entête = false) =>
  `<w:tr><w:trPr><w:cantSplit/>${entête ? '<w:tblHeader/>' : ''}</w:trPr>${cellules}</w:tr>`;

const tableau = (bloc: Extract<BlocPssi, { type: 'tableau' }>) => {
  const largeurs = largeursColonnes(bloc.colonnes.length);
  const cartouche = bloc.variante === 'cartouche';
  const miseEnFormeEntête: MiseEnForme = cartouche ? { gras: true, couleur: couleursDocx.blanc } : { gras: true };
  const fondEntête = cartouche ? couleursDocx.bleuFrance : couleursDocx.fondEntête;

  const entête = ligne(
    bloc.colonnes
      .map((colonne, index) =>
        cellule(
          largeurs[index],
          paragraphe([{ type: 'texte', texte: colonne }], { style: 'TableText', miseEnForme: miseEnFormeEntête }),
          fondEntête
        )
      )
      .join(''),
    true
  );
  const lignes = bloc.lignes.map((cellules) =>
    ligne(
      cellules.map((segments, index) => cellule(largeurs[index], paragraphe(segments, { style: 'TableText' }))).join('')
    )
  );

  return (
    `<w:tbl><w:tblPr><w:tblW w:w="${largeurUtileDocx}" w:type="dxa"/>` +
    `<w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(bordure).join('')}</w:tblBorders>` +
    '<w:tblLayout w:type="fixed"/>' +
    '<w:tblCellMar><w:left w:w="100" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar>' +
    '<w:tblLook w:val="04A0"/></w:tblPr>' +
    `<w:tblGrid>${largeurs.map((largeur) => `<w:gridCol w:w="${largeur}"/>`).join('')}</w:tblGrid>` +
    `${entête}${lignes.join('')}</w:tbl>${paragrapheVide('<w:spacing w:after="0"/>')}`
  );
};

const signature = (bloc: Extract<BlocPssi, { type: 'signature' }>) => {
  const moitié = largeurUtileDocx / 2;
  const espaceDeSignature = '<w:p/><w:p/><w:p/>';
  return (
    paragrapheVide('<w:spacing w:before="600"/>') +
    `<w:tbl><w:tblPr><w:tblW w:w="${largeurUtileDocx}" w:type="dxa"/>` +
    `<w:tblBorders>${bordure('top')}</w:tblBorders><w:tblLook w:val="04A0"/></w:tblPr>` +
    `<w:tblGrid><w:gridCol w:w="${moitié}"/><w:gridCol w:w="${moitié}"/></w:tblGrid>` +
    ligne(
      cellule(moitié, paragraphe(bloc.lieuEtDate, { style: 'Normal' }) + espaceDeSignature) +
        cellule(moitié, paragraphe(bloc.signataire, { style: 'Normal' }) + espaceDeSignature)
    ) +
    '</w:tbl>' +
    paragrapheVide('<w:spacing w:after="0"/>')
  );
};

const stylesDeTitre = { 1: 'Title', 2: 'Heading1', 3: 'Heading2' } as const;

/** Convertit un bloc du modèle de document en éléments de `w:body`. */
export const convertisBloc = (bloc: BlocPssi): string => {
  switch (bloc.type) {
    case 'titre':
      return paragraphe(bloc.segments, { style: stylesDeTitre[bloc.niveau] });
    case 'paragraphe':
      return paragraphe(bloc.segments, { style: bloc.variante === 'meta' ? 'Meta' : 'Normal' });
    case 'liste':
      return bloc.éléments.map((élément) => paragraphe(élément, { style: 'ListParagraph', puce: true })).join('');
    case 'tableau':
      return tableau(bloc);
    case 'signature':
      return signature(bloc);
  }
};
