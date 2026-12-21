/**
 * Parties fixes d'un fichier Word (styles, numérotation, relations…).
 *
 * Le format OOXML impose ses propres unités (vingtièmes de point, demi-points) et des couleurs hexadécimales : les
 * valeurs ci-dessous reprennent les teintes DSFR utilisées dans l'aperçu, indiquées en commentaire.
 */

export const couleursDocx = {
  /** `--text-title-blue-france` */
  bleuFrance: '000091',
  /** `--text-default-warning` : éléments restant à compléter */
  àCompléter: 'B34000',
  /** `--text-mention-grey` */
  mention: '666666',
  /** `--border-default-grey` */
  bordure: 'BFBFBF',
  /** `--background-alt-grey` */
  fondEntête: 'EEEEEE',
  blanc: 'FFFFFF',
} as const;

/** Largeur utile de la page A4 entre les marges, en vingtièmes de point. */
export const largeurUtileDocx = 9360;

export const typeMimeDocx = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

const déclarationXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';

const espacesDeNoms =
  'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" ' +
  'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';

const typeDeContenu = 'application/vnd.openxmlformats-officedocument.wordprocessingml';

export const créeTypesDeContenu = () =>
  `${déclarationXml}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
  '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
  '<Default Extension="xml" ContentType="application/xml"/>' +
  `<Override PartName="/word/document.xml" ContentType="${typeDeContenu}.document.main+xml"/>` +
  `<Override PartName="/word/styles.xml" ContentType="${typeDeContenu}.styles+xml"/>` +
  `<Override PartName="/word/numbering.xml" ContentType="${typeDeContenu}.numbering+xml"/>` +
  `<Override PartName="/word/footer1.xml" ContentType="${typeDeContenu}.footer+xml"/>` +
  '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>' +
  '</Types>';

export const créeRelationsRacine = () =>
  `${déclarationXml}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
  '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
  '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>' +
  '</Relationships>';

export const créeRelationsDocument = () =>
  `${déclarationXml}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
  '<Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
  '<Relationship Id="rIdNum" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/>' +
  '<Relationship Id="rIdFooter" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>' +
  '</Relationships>';

export const créeDocument = (corps: string) =>
  `${déclarationXml}<w:document ${espacesDeNoms}><w:body>${corps}` +
  '<w:sectPr><w:footerReference w:type="default" r:id="rIdFooter"/>' +
  '<w:pgSz w:w="11906" w:h="16838"/>' +
  '<w:pgMar w:top="1418" w:right="1273" w:bottom="1418" w:left="1273" w:header="709" w:footer="709" w:gutter="0"/>' +
  '</w:sectPr></w:body></w:document>';

export const créePiedDePage = (texte: string) =>
  `${déclarationXml}<w:ftr ${espacesDeNoms}><w:p><w:pPr><w:pStyle w:val="Footer"/></w:pPr>` +
  `<w:r><w:t xml:space="preserve">${texte}</w:t></w:r>` +
  '<w:r><w:fldChar w:fldCharType="begin"/></w:r>' +
  '<w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r>' +
  '<w:r><w:fldChar w:fldCharType="separate"/></w:r>' +
  '<w:r><w:t>1</w:t></w:r>' +
  '<w:r><w:fldChar w:fldCharType="end"/></w:r></w:p></w:ftr>';

const style = (id: string, nom: string, contenu: string, options = '') =>
  `<w:style w:type="paragraph" ${options}w:styleId="${id}"><w:name w:val="${nom}"/>${contenu}</w:style>`;

export const créeStyles = () =>
  `${déclarationXml}<w:styles ${espacesDeNoms}>` +
  '<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial" w:eastAsia="Arial"/>' +
  '<w:sz w:val="21"/><w:szCs w:val="21"/><w:lang w:val="fr-FR"/></w:rPr></w:rPrDefault>' +
  '<w:pPrDefault><w:pPr><w:spacing w:after="140" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>' +
  style('Normal', 'Normal', '<w:qFormat/>', 'w:default="1" ') +
  style(
    'Title',
    'Title',
    '<w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:after="80"/></w:pPr>' +
      `<w:rPr><w:b/><w:color w:val="${couleursDocx.bleuFrance}"/><w:sz w:val="40"/><w:szCs w:val="40"/></w:rPr>`
  ) +
  style(
    'Meta',
    'Meta',
    '<w:basedOn w:val="Normal"/><w:pPr><w:spacing w:after="360"/></w:pPr>' +
      `<w:rPr><w:color w:val="${couleursDocx.mention}"/><w:sz w:val="19"/><w:szCs w:val="19"/></w:rPr>`
  ) +
  style(
    'Heading1',
    'heading 1',
    '<w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/>' +
      '<w:pPr><w:keepNext/><w:pBdr>' +
      `<w:bottom w:val="single" w:sz="12" w:space="2" w:color="${couleursDocx.bleuFrance}"/></w:pBdr>` +
      '<w:spacing w:before="400" w:after="120"/><w:outlineLvl w:val="0"/></w:pPr>' +
      `<w:rPr><w:b/><w:color w:val="${couleursDocx.bleuFrance}"/><w:sz w:val="28"/><w:szCs w:val="28"/></w:rPr>`
  ) +
  style(
    'Heading2',
    'heading 2',
    '<w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/>' +
      '<w:pPr><w:keepNext/><w:spacing w:before="240" w:after="80"/><w:outlineLvl w:val="1"/></w:pPr>' +
      '<w:rPr><w:b/><w:sz w:val="23"/><w:szCs w:val="23"/></w:rPr>'
  ) +
  style(
    'ListParagraph',
    'List Paragraph',
    '<w:basedOn w:val="Normal"/><w:pPr><w:spacing w:after="60"/><w:ind w:left="567" w:hanging="283"/><w:contextualSpacing/></w:pPr>'
  ) +
  style(
    'TableText',
    'Table Text',
    '<w:basedOn w:val="Normal"/><w:pPr><w:spacing w:before="40" w:after="40" w:line="240" w:lineRule="auto"/></w:pPr>' +
      '<w:rPr><w:sz w:val="18"/><w:szCs w:val="18"/></w:rPr>'
  ) +
  style(
    'Footer',
    'footer',
    '<w:basedOn w:val="Normal"/><w:pPr><w:spacing w:after="0"/><w:jc w:val="right"/></w:pPr>' +
      `<w:rPr><w:color w:val="${couleursDocx.mention}"/><w:sz w:val="16"/><w:szCs w:val="16"/></w:rPr>`
  ) +
  '</w:styles>';

export const créeNumérotation = () =>
  `${déclarationXml}<w:numbering ${espacesDeNoms}>` +
  '<w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="hybridMultilevel"/>' +
  '<w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:lvlJc w:val="left"/>' +
  '<w:pPr><w:ind w:left="567" w:hanging="283"/></w:pPr><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/></w:rPr></w:lvl>' +
  '</w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>';

export const créePropriétés = (titre: string, créateur: string, date: string) =>
  `${déclarationXml}<cp:coreProperties ` +
  'xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" ' +
  'xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" ' +
  'xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">' +
  `<dc:title>${titre}</dc:title><dc:creator>${créateur}</dc:creator><dc:language>fr-FR</dc:language>` +
  `<dcterms:created xsi:type="dcterms:W3CDTF">${date}</dcterms:created>` +
  `<dcterms:modified xsi:type="dcterms:W3CDTF">${date}</dcterms:modified></cp:coreProperties>`;
