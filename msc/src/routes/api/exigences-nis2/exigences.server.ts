import type { RequestEvent } from '@sveltejs/kit';
import { parametresRepetes } from '#server/http/parametresRepetes';
import {
  Correspondance,
  Exigence,
  versLangueConnue,
  versReferentiel,
  type ExigenceAvecCorrespondances,
  type Langue,
  type Referentiel,
} from '#server/metier/nis2/exigence';

import { schemaRessourceExigencesNis2 } from './schema.server';

export const exigences = async ({ locals, url }: RequestEvent, format: 'json' | 'csv') => {
  const validation = schemaRessourceExigencesNis2.safeParse({ query: parametresRepetes(url.searchParams) });
  if (!validation.success) return new Response('Bad Request', { status: 400 });

  const { source, cible, langue } = validation.data.query;
  const referentielSource = versReferentiel(source);
  const referentielCible = versReferentiel(cible);
  if (referentielSource !== 'NIS2' && referentielCible !== 'NIS2') {
    return new Response('Not Found', { status: 404 });
  }
  const langueConnue = versLangueConnue(langue);

  if (format === 'json') {
    const exigences = await locals.nis2.exigences(referentielSource, referentielCible);
    return Response.json(creerRepresentationExigences(exigences, langueConnue));
  }

  const csv = await locals.nis2.exporteCsv(referentielSource, referentielCible, langueConnue);
  const nom = nomFichierCsv(referentielSource, referentielCible, langue) + '.csv';

  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename=' + nom,
    },
  });
};
function nomFichierCsv(referentielSource: Referentiel, referentielCible: Referentiel, langue?: string) {
  const avecLangue = (nom: string) => {
    const langueConnue = versLangueConnue(langue);
    return `${nom}${langueConnue === 'FR' ? '' : '-' + langueConnue}`;
  };

  if (referentielCible === 'ISO') {
    return avecLangue('Comparaison_ReCyf-NIS2_ISO');
  } else if (referentielCible === 'AE') {
    return avecLangue('Comparaison_ReCyf-NIS2_Annexe_Reglement_execution_2024_2690');
  } else if (referentielCible === 'CyFun23') {
    return avecLangue('Comparaison_ReCyf-NIS2_CyberFundamentals_Framework_2023_Belgique');
  } else if (referentielSource === 'ISO') {
    return avecLangue('Comparaison_ISO_ReCyf-NIS2');
  } else if (referentielSource === 'AE') {
    return avecLangue('Comparaison_Annexe_Reglement_execution_2024_2690_ReCyf-NIS2');
  } else if (referentielSource === 'CyFun23') {
    return avecLangue('Comparaison_CyberFundamentals_Framework_2023_Belgique_ReCyf-NIS2');
  } else {
    return avecLangue('Liste_des_exigences_applicables_a_NIS2');
  }
}

function creerRepresentationExigences(exigences: Exigence[], langue: Langue) {
  const exigencesTraduites = (correspondances: Record<string, Correspondance>, referentiel: string) =>
    correspondances[referentiel]?.exigences.map((ec) => ({
      ...ec,
      contenu: langue === 'EN' ? ec.contenuEnAnglais : ec.contenu,
      contenuEnAnglais: undefined,
    }));

  const correspondanceAvecExigencesTraduites = (
    correspondances: Record<string, Correspondance>,
    referentiel: string
  ) =>
    Object.hasOwn(correspondances, referentiel)
      ? {
          [referentiel]: {
            ...correspondances[referentiel],
            exigences: exigencesTraduites(correspondances, referentiel),
            observations:
              (langue === 'EN' ? correspondances[referentiel].observations?.contenuEnAnglais : undefined) ??
              correspondances[referentiel].observations?.contenu,
          },
        }
      : {};

  return exigences.map((e) => {
    const exigenceAvecCorrespondance = e as unknown as ExigenceAvecCorrespondances;
    const correspondances = exigenceAvecCorrespondance.correspondances;

    return {
      ...e,
      contenu: langue === 'EN' ? e.contenuEnAnglais : e.contenu,
      contenuEnAnglais: undefined,
      correspondances: {
        ...correspondanceAvecExigencesTraduites(correspondances, 'NIS2'),
        ...correspondanceAvecExigencesTraduites(correspondances, 'ISO'),
        ...correspondanceAvecExigencesTraduites(correspondances, 'AE'),
        ...correspondanceAvecExigencesTraduites(correspondances, 'CyFun23'),
      },
    };
  });
}
