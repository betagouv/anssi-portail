import type { Activite } from '$lib/nis2-simulateur/metier/Activite.definitions';
import { contientUnParmi } from '$lib/nis2-simulateur/metier/commun.predicats';
import type { SecteurActivite, SecteurComposite } from '$lib/nis2-simulateur/metier/SecteurActivite.definitions';
import { ValeursSecteursComposites } from '$lib/nis2-simulateur/metier/SecteurActivite.valeurs';

export const estUnSecteurAvecDesSousSecteurs = (secteur: string): secteur is SecteurComposite =>
  ValeursSecteursComposites.includes(secteur as SecteurComposite);

export const estSecteurAutre = (secteur: SecteurActivite) => secteur.startsWith('autre');

export const doitPasserParLocalisationFournitureServicesNumeriques = (activites: Activite[]) =>
  contientUnParmi(
    'fournisseurReseauxCommunicationElectroniquesPublics',
    'fournisseurServiceCommunicationElectroniquesPublics'
  )(activites);

export const doitPasserParLocalisationEtablissementPrincipal = (secteurs: SecteurActivite[], activites: Activite[]) => {
  const ticOuFournisseurNumerique = contientUnParmi('gestionServicesTic', 'fournisseursNumeriques')(secteurs);

  const activiteFournisseurServiceNumerique = contientUnParmi(
    'registresNomsDomainesPremierNiveau',
    'fournisseurServicesDNS',
    'fournisseurServicesInformatiqueNuage',
    'fournisseurServiceCentresDonnees',
    'fournisseurReseauxDiffusionContenu',
    'fournisseurServicesEnregristrementNomDomaine'
  )(activites);

  return ticOuFournisseurNumerique || activiteFournisseurServiceNumerique;
};
