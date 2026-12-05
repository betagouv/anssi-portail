import { basename, join } from 'node:path';

import type { Utilisateur } from '@metier/utilisateur.js';
import { valideLeCorpsJSON } from '@http/corpsJson.js';
import { parametresRepetes } from '@http/parametresRepetes.js';
import { selectionneConfigCellarDeposePourUnBucket } from '@infra/adaptateurCellar.js';

import type { ConfigurationServeur } from '../../configurationServeur.js';
import { corpsVide } from '../../http/corpsVide.js';
import { schemaAjoutDocumentGuide } from './ressourceDocumentsGuide.schema.js';

const autorisé = (utilisateur: Utilisateur | undefined, connexionAvecMFA: boolean | undefined) =>
  connexionAvecMFA && utilisateur?.peutManipulerLesDocumentsDUnGuide();

const refus = () => Response.json({ erreur: "Vous n'êtes pas autorisé à ajouter un document" }, { status: 403 });
const guideIntrouvable = (id: string) => Response.json({ erreur: `Le guide "${id}" est introuvable` }, { status: 404 });

export const apiDocumentsGuide = ({
  adaptateurEnvironnement,
  cellar,
  entrepotGuideTravail,
  generateurImage,
}: ConfigurationServeur) => ({
  liste: async (id: string, utilisateur?: Utilisateur, connexionAvecMFA?: boolean) => {
    if (!autorisé(utilisateur, connexionAvecMFA)) return refus();
    const guide = await entrepotGuideTravail.parId(id);
    if (!guide) return guideIntrouvable(id);

    const configuration = selectionneConfigCellarDeposePourUnBucket(adaptateurEnvironnement, 'GESTION_GUIDES');
    return Response.json(
      guide.listeDocuments.map((document) => ({
        libelle: document.libelle,
        nomFichier: document.nomFichier,
        chemin: new URL(join(configuration.nomDuBucket, document.nomFichier), configuration.url),
      }))
    );
  },
  ajoute: async (requête: Request, id: string, utilisateur?: Utilisateur, connexionAvecMFA?: boolean) => {
    if (!autorisé(utilisateur, connexionAvecMFA)) return refus();
    let formulaire: FormData;
    try {
      formulaire = await requête.formData();
    } catch {
      return Response.json({ erreur: 'Document obligatoire' }, { status: 400 });
    }
    const document = formulaire.getAll('document-guide')[0];
    if (!(document instanceof File) || !document.name) {
      return Response.json({ erreur: 'Document obligatoire' }, { status: 400 });
    }
    const paramètres = new URLSearchParams();
    for (const [champ, valeur] of formulaire) {
      if (typeof valeur === 'string') paramètres.append(champ, valeur);
      else if (valeur !== document) return Response.json({ erreur: 'Une erreur est survenue' }, { status: 400 });
    }
    const nom = basename(document.name.replaceAll('\\', '/'));
    const validation = schemaAjoutDocumentGuide.safeParse({
      body: parametresRepetes(paramètres),
      file: { originalname: nom, mimetype: document.type },
    });
    if (!validation.success) return new Response('Bad Request', { status: 400 });

    const guide = await entrepotGuideTravail.parId(id);
    if (!guide) return guideIntrouvable(id);
    const contenu = Buffer.from(await document.arrayBuffer());
    await cellar.depose({ contenu, nom, typeDeContenu: document.type }, 'GESTION_GUIDES');
    if (guide.possedeLeDocument(nom)) {
      return Response.json({ erreur: `Le document "${nom}" existe déjà pour ce guide` }, { status: 400 });
    }
    if (validation.data.body.genereVisuel === 'true') {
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
    guide.ajouteLeDocument({ libelle: validation.data.body.libelleDuLien, nomFichier: nom });
    await guide.sauvegarde(entrepotGuideTravail);
    return new Response(null, { status: 201 });
  },
  supprime: async (
    requête: Request,
    id: string,
    nom: string,
    utilisateur?: Utilisateur,
    connexionAvecMFA?: boolean
  ) => {
    if (!autorisé(utilisateur, connexionAvecMFA)) return refus();
    const validation = await valideLeCorpsJSON(requête, corpsVide);
    if ('erreur' in validation) return validation.erreur;
    const guide = await entrepotGuideTravail.parId(id);
    if (!guide) return guideIntrouvable(id);

    if (!guide.possedeLeDocument(nom)) {
      return Response.json({ erreur: `Le document "${nom}" n'existe pas` }, { status: 404 });
    }
    guide.supprimeLeDocument(nom);
    await guide.sauvegarde(entrepotGuideTravail);
    await cellar.supprime(nom, 'GESTION_GUIDES');
    return new Response(null, { status: 204 });
  },
});
