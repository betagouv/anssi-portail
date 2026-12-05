import { RepartitionResultatsTest } from '@metier/mini-tests/maturite-cyber/repartitionResultatsTest.js';
import { RésultatTestMaturité } from '@metier/mini-tests/maturite-cyber/resultatTestMaturite.js';
import { SessionDeGroupe } from '@metier/mini-tests/maturite-cyber/sessionDeGroupe.js';
import { estCodeRegion, regionParCode } from '@metier/referentielRegions.js';
import { estCodeSecteur, secteurParCode } from '@metier/referentielSecteurs.js';
import { trancheEffectifParCode } from '@metier/referentielTranchesEffectifEtablissement.js';
import type { Utilisateur } from '@metier/utilisateur.js';
import { ProprieteTestRevendiquee } from '@bus/evenements/proprieteTestRevendiquee.js';
import { TestRealise } from '@bus/evenements/testRealise.js';
import { ResultatRechercheEntreprise } from '@infra/adaptateurRechercheEntreprise.js';

import type { InfosOrganisation } from '../../../lib/mini-tests/maturite-cyber/ResultatsTest.type.js';
import type { ConfigurationServeur } from '../../configurationServeur.js';
import type { SaisieRésultatMaturité } from './resultatMaturite.js';

const présentationOrganisation = (
  résulatTest: RésultatTestMaturité,
  résultatRechercheOrganisation?: ResultatRechercheEntreprise
): InfosOrganisation | undefined => {
  const codeTrancheEffectif = résultatRechercheOrganisation?.codeTrancheEffectif ?? résulatTest.tailleOrganisation;
  const codeRegion = résultatRechercheOrganisation?.codeRegion ?? résulatTest.region;
  const codeSecteur = résultatRechercheOrganisation?.codeSecteur ?? résulatTest.secteur;

  const trancheEffectif = codeTrancheEffectif ? trancheEffectifParCode(codeTrancheEffectif) : undefined;
  const region = estCodeRegion(codeRegion)
    ? {
        code: codeRegion,
        libelle: regionParCode(codeRegion).nom,
      }
    : undefined;

  const secteur = secteurParCode(codeSecteur);

  if (!region && !trancheEffectif && !secteur) {
    return undefined;
  }

  return {
    region,
    secteur,
    trancheEffectif,
  };
};

export const opérationsMaturité = ({
  adaptateurEnvironnement,
  adaptateurRechercheEntreprise,
  busEvenements,
  entrepôtRésultatTestMaturité,
  entrepotSessionDeGroupe,
  generateurCodeSessionDeGroupe,
}: ConfigurationServeur) => ({
  dernierRésultat: async (utilisateur?: Utilisateur) => {
    if (!utilisateur) return;
    const résultat = await entrepôtRésultatTestMaturité.dernierPourUtilisateur(utilisateur);
    if (!résultat) return;

    const organisation = await adaptateurRechercheEntreprise.rechercheOrganisation(utilisateur.siretEntite, null);
    return {
      reponses: résultat.reponses,
      dateRealisation: résultat.dateRealisation,
      idNiveau: résultat.niveau(),
      organisation: présentationOrganisation(résultat, organisation),
    };
  },
  résultats: async (utilisateur?: Utilisateur) => {
    if (!utilisateur) return;
    const résultats = await entrepôtRésultatTestMaturité.pourUtilisateur(utilisateur);

    return résultats.map((résultat) => ({
      id: résultat.id,
      niveau: résultat.niveau(),
      dateRealisation: résultat.dateRealisation,
      reponses: résultat.reponses,
    }));
  },
  enregistreRésultat: async (
    { tailleOrganisation, region, secteur, reponses, codeSessionGroupe }: SaisieRésultatMaturité,
    utilisateur?: Utilisateur
  ) => {
    const résultat = new RésultatTestMaturité({
      tailleOrganisation: tailleOrganisation ?? undefined,
      region: region ?? undefined,
      secteur: secteur ?? undefined,
      reponses,
      codeSessionGroupe,
    });
    if (utilisateur) await résultat.revendiquePropriete(utilisateur, adaptateurRechercheEntreprise);
    await entrepôtRésultatTestMaturité.ajoute(résultat);

    await busEvenements.publie(
      new TestRealise({
        region: résultat.region,
        secteur: résultat.secteur,
        tailleOrganisation: résultat.tailleOrganisation,
        reponses,
        codeSessionGroupe,
        idResultatTest: résultat.id,
      })
    );
    if (utilisateur) {
      await busEvenements.publie(new ProprieteTestRevendiquee({ idResultatTest: résultat.id, utilisateur }));
    }

    return { id: résultat.id };
  },
  revendiqueRésultat: async (id: string, utilisateur?: Utilisateur) => {
    const résultat = await entrepôtRésultatTestMaturité.parId(id);
    if (!résultat) return 'introuvable' as const;
    if (!utilisateur) return 'indisponible' as const;
    if (résultat.utilisateur?.email && résultat.utilisateur.email !== utilisateur.email) {
      return 'interdit' as const;
    }
    if (résultat.utilisateur?.email === utilisateur.email) return 'revendiqué' as const;

    await résultat.revendiquePropriete(utilisateur, adaptateurRechercheEntreprise);
    await entrepôtRésultatTestMaturité.metsÀjour(résultat);
    await busEvenements.publie(new ProprieteTestRevendiquee({ utilisateur, idResultatTest: résultat.id }));
    return 'revendiqué' as const;
  },
  répartition: async ({
    secteur,
    region,
    tailleOrganisation,
  }: {
    secteur?: string;
    region?: string;
    tailleOrganisation?: string;
  }) => {
    const codeSecteur = estCodeSecteur(secteur) ? secteur : undefined;
    const codeRegion = estCodeRegion(region) ? region : undefined;
    const tranche = trancheEffectifParCode(tailleOrganisation);
    const résultats = await entrepôtRésultatTestMaturité.parFiltresEnOmettantUtilisateur({
      codeSecteur,
      codeRegion,
      codeTrancheEffectif: tranche.code === 'NN' ? undefined : tranche.code,
    });
    if (résultats.length < adaptateurEnvironnement.repartition.nombreMinimumDeResultats()) {
      return;
    }
    return new RepartitionResultatsTest(résultats).calculeRepartitionParNiveau();
  },
  créeSession: async () => {
    const session = await SessionDeGroupe.cree(generateurCodeSessionDeGroupe);
    await entrepotSessionDeGroupe.ajoute(session);
    return {
      code: session.code,
      lienParticipant: `${adaptateurEnvironnement.urlBaseMSC()}/test-maturite?session-groupe=${session.code}`,
    };
  },
  vérifieSession: async (code: string) => {
    const session = await entrepotSessionDeGroupe.parCode(code);
    return Boolean(session);
  },
  résultatsSession: async (code: string) => {
    const session = await entrepotSessionDeGroupe.parCode(code);
    return session?.resultatSession(entrepôtRésultatTestMaturité);
  },
});
