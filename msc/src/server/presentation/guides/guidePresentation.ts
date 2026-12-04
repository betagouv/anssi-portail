import { Guide } from '@metier/guide.js';
import { AdaptateurEnvironnement } from '@infra/adaptateurEnvironnement.js';

export const guidePresentation = (adaptateurEnvironnement: AdaptateurEnvironnement) => (guide: Guide) => ({
  id: guide.id,
  nom: guide.nom,
  description: guide.description,
  langue: guide.langue,
  collections: guide.collections,
  listeDocuments: guide.listeDocuments,
  nomsAnciensDocuments: guide.nomsAnciensDocuments,
  thematique: guide.thematique,
  besoins: guide.besoins,
  lienCourt: guide.lienCourt,
  dateMiseAJour: guide.dateMiseAJour.toString({ fractionalSecondDigits: 3 }),
  image: {
    petite: `/documents-guides/${guide.id}/588.avif`,
    grande: `/documents-guides/${guide.id}/origine.avif`,
  },
  documents: guide.listeDocuments.map((document) => ({
    libelle: document.libelle,
    url: `${adaptateurEnvironnement.urlBaseMSC()}/documents-guides/${document.nomFichier}`,
  })),
});
