import { AdaptateurCellar } from '@infra/adaptateurCellar.js';

import type { EtatSante, SanteDocumentGuide, SanteGuide, SanteGuides } from '../../lib/catalogue/santeGuide.js';
import { Guide } from './guide.js';

export type ServiceSanteGuides = {
  calculeSante: (guides: Guide[]) => Promise<SanteGuides>;
};

export const fabriqueServiceSanteGuides = (adaptateurCellar: AdaptateurCellar): ServiceSanteGuides => {
  const booleanVersEtat = (valeur: boolean): EtatSante => (valeur ? 'ok' : 'ko');

  const santeDocuments = async (guide: Guide): Promise<SanteDocumentGuide[]> =>
    await Promise.all(
      guide.listeDocuments.map(async (document) => ({
        nom: document.nomFichier,
        etat: booleanVersEtat(await adaptateurCellar.existe(document.nomFichier, 'GUIDES')),
      }))
    );

  const etatImage = async (guide: Guide, format: string) =>
    booleanVersEtat(await adaptateurCellar.existe(`${guide.id}/${format}.avif`, 'GUIDES'));

  const enBonneSante = ({ documents, images }: SanteGuide) =>
    documents.every(({ etat }) => etat === 'ok') && Object.values(images).every((etat) => etat === 'ok');

  return {
    calculeSante: async (guides: Guide[]) => {
      const tousLesGuides = await Promise.all(
        guides.map(async (guide) => {
          const documents = await santeDocuments(guide);

          const images = {
            '588': await etatImage(guide, '588'),
            origine: await etatImage(guide, 'origine'),
          };

          return { id: guide.id, documents, images };
        })
      );

      return {
        guidesAvecProbleme: tousLesGuides.filter((guide) => !enBonneSante(guide)),
        guidesEnBonneSante: tousLesGuides.filter(enBonneSante),
      };
    },
  };
};
