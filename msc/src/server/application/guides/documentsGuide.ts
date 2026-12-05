import { join } from 'node:path';

import { selectionneConfigCellarDeposePourUnBucket } from '@infra/adaptateurCellar.js';

import type { ConfigurationServeur } from '../../configurationServeur.js';

export const documentsGuide = ({
  adaptateurEnvironnement,
  cellar,
  entrepotGuideTravail,
  generateurImage,
}: ConfigurationServeur) => ({
  liste: async (id: string) => {
    const guide = await entrepotGuideTravail.parId(id);
    if (!guide) return undefined;

    const configuration = selectionneConfigCellarDeposePourUnBucket(adaptateurEnvironnement, 'GESTION_GUIDES');
    return guide.listeDocuments.map((document) => ({
      libelle: document.libelle,
      nomFichier: document.nomFichier,
      chemin: new URL(join(configuration.nomDuBucket, document.nomFichier), configuration.url),
    }));
  },
  ajoute: async (id: string, document: File, nom: string, libellé: string, génèreVisuel: boolean) => {
    const guide = await entrepotGuideTravail.parId(id);
    if (!guide) return 'guide-introuvable' as const;
    const contenu = Buffer.from(await document.arrayBuffer());
    await cellar.depose({ contenu, nom, typeDeContenu: document.type }, 'GESTION_GUIDES');
    if (guide.possedeLeDocument(nom)) {
      return 'déjà-présent' as const;
    }
    if (génèreVisuel) {
      const origine = await generateurImage.depuisPdf(contenu);
      const largeur588 = await generateurImage.depuisPdf(contenu, { largeur: 588 });
      await cellar.depose(
        { contenu: origine, nom: `${guide.id}/origine.avif`, typeDeContenu: 'image/avif' },
        'GESTION_GUIDES'
      );
      await cellar.depose(
        { contenu: largeur588, nom: `${guide.id}/588.avif`, typeDeContenu: 'image/avif' },
        'GESTION_GUIDES'
      );
    }
    guide.ajouteLeDocument({ libelle: libellé, nomFichier: nom });
    await guide.sauvegarde(entrepotGuideTravail);
    return 'ajouté' as const;
  },
  supprime: async (id: string, nom: string) => {
    const guide = await entrepotGuideTravail.parId(id);
    if (!guide) return 'guide-introuvable' as const;

    if (!guide.possedeLeDocument(nom)) {
      return 'document-introuvable' as const;
    }
    guide.supprimeLeDocument(nom);
    await guide.sauvegarde(entrepotGuideTravail);
    await cellar.supprime(nom, 'GESTION_GUIDES');
    return 'supprimé' as const;
  },
});
