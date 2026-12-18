import { strToU8, zipSync } from 'fflate';

import { créeModèleDocument } from '../document/modeleDocument';
import type { DonnéesPssi } from '../etat/etatPssi.types';
import { convertisBloc, échappeXml } from './ooxml';
import {
  créeDocument,
  créeNumérotation,
  créePiedDePage,
  créePropriétés,
  créeRelationsDocument,
  créeRelationsRacine,
  créeStyles,
  créeTypesDeContenu,
} from './partiesDocx';

export { typeMimeDocx } from './partiesDocx';

/** `PSSI-<organisation>.docx`, avec le nom de l'organisation sans accent ni caractère spécial. */
export const nomFichierDocx = (nomOrganisation: string): string => {
  const nomSimplifié = nomOrganisation
    .trim()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();
  return `PSSI-${nomSimplifié || 'organisation'}.docx`;
};

/**
 * Génère le fichier Word de la PSSI à partir des données du formulaire, sans aucun appel réseau.
 * La date est un paramètre pour que le résultat soit reproductible dans les tests.
 */
export const créeDocx = (données: DonnéesPssi, maintenant: Date = new Date()): Uint8Array => {
  const { blocs } = créeModèleDocument(données);
  const organisation = données.organisation.nom.trim();
  const version = données.approbation.version.trim() || '1.0';
  const titre = organisation ? `PSSI – ${organisation}` : 'PSSI';
  const piedDePage = `${organisation ? `PSSI – ${organisation}` : 'PSSI'} – version ${version} – page `;
  const date = maintenant.toISOString().replace(/\.\d+Z$/, 'Z');

  return zipSync(
    {
      '[Content_Types].xml': strToU8(créeTypesDeContenu()),
      '_rels/.rels': strToU8(créeRelationsRacine()),
      'word/_rels/document.xml.rels': strToU8(créeRelationsDocument()),
      'word/document.xml': strToU8(créeDocument(blocs.map(convertisBloc).join(''))),
      'word/styles.xml': strToU8(créeStyles()),
      'word/numbering.xml': strToU8(créeNumérotation()),
      'word/footer1.xml': strToU8(créePiedDePage(échappeXml(piedDePage))),
      'docProps/core.xml': strToU8(créePropriétés(échappeXml(titre), échappeXml(organisation), date)),
    },
    { level: 6, mtime: maintenant }
  );
};
