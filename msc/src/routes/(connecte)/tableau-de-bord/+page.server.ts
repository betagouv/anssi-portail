import { calculeCodeSecteurContact } from '@anssi-portail/contacts-sectoriels';

import { estCodeRegion } from '$lib/contacts/contacts.type';
import { chargeItemsFavoris } from '$lib/favoris/chargeItemsFavoris.server';
import type { IdNiveau } from '$lib/niveaux-maturite/NiveauxMaturite.type';
import type { Mesure } from '$lib/parcours-securisation/mesures/mesure';

import type { PageServerLoad } from './$types';
import { obtientLaProchaineMesure } from './parcours/prochaineMesure';

const progression = (mesures: Mesure[]) => ({
  nombreMesures: mesures.length,
  nombreMesuresPrisesEnCompte: mesures.filter((m) => m.estPriseEnCompte).length,
});

export const load: PageServerLoad = async ({ depends, locals, parent }) => {
  depends('msc:resultats-maturite');
  const signale = (erreur: unknown) => {
    locals.rapporteur.erreur(erreur);
    return undefined;
  };
  const [{ profil }, annuaire, financements, itemsFavoris, réalisationMiniTests] = await Promise.all([
    parent(),
    locals.contenus.chargeContacts().catch(signale),
    locals.listeFinancements().catch(signale),
    locals.favoris
      .liste()
      .then((liste) => chargeItemsFavoris(liste?.ids ?? [], locals.contenus))
      .catch(signale),
    locals.miniTests.chargeRésultats().catch(signale),
  ]);
  const parcours = profil?.parcoursSecurisation.parcoursActuel;
  const [moduleCyberdépart, modules, pourcentageNiveau, dernièreMesurePriseEnCompte] = await Promise.all([
    parcours === 'allégé' ? locals.parcours.chargeModule(1).catch(signale) : undefined,
    parcours === 'complet' ? locals.parcours.chargeParcoursComplet().catch(signale) : undefined,
    pourcentageDuNiveau(réalisationMiniTests?.maturité.niveau),
    parcours ? locals.parcours.dernièreMesurePriseEnCompte().catch(signale) : undefined,
  ]);
  const codeSecteur = calculeCodeSecteurContact(profil?.codeActivite);
  const région = profil?.codeRegion;
  return {
    contactSectoriel: codeSecteur ? annuaire?.sectoriels[codeSecteur] : undefined,
    contactsRégionaux: région && estCodeRegion(région) ? annuaire?.regionaux[région] : undefined,
    contactsNationaux: annuaire?.nationaux ?? [],
    financements: financements ?? [],
    itemsFavoris: itemsFavoris ?? [],
    réalisationMiniTests,
    pourcentageNiveau,
    cyberdépart: moduleCyberdépart
      ? {
          ...progression(moduleCyberdépart.mesures),
          cibleBadge: moduleCyberdépart.cibleBadge ?? 0,
          prochaineMesureÀFaire: obtientLaProchaineMesure([moduleCyberdépart], dernièreMesurePriseEnCompte),
        }
      : undefined,
    parcoursComplet: modules
      ? {
          ...progression(modules.flatMap((module) => module.mesures)),
          progressionParModule: modules.map(({ id, nom, mesures }) => ({ id, nom, ...progression(mesures) })),
          prochaineMesureÀFaire: obtientLaProchaineMesure(modules, dernièreMesurePriseEnCompte),
        }
      : undefined,
  };

  async function pourcentageDuNiveau(niveau: IdNiveau | undefined) {
    if (!niveau) return;
    const statistiques = await locals.chargeStatistiques().catch(signale);
    if (statistiques && statistiques.testsMaturite.total > 0) {
      return Math.round((100 * statistiques.testsMaturite.parNiveau[niveau]) / statistiques.testsMaturite.total);
    }
  }
};
