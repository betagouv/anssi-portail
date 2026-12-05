import { RepartitionResultatsTest } from '@metier/mini-tests/maturite-cyber/repartitionResultatsTest.js';
import { RésultatTestMaturité } from '@metier/mini-tests/maturite-cyber/resultatTestMaturite.js';
import { SessionDeGroupe } from '@metier/mini-tests/maturite-cyber/sessionDeGroupe.js';
import { CodeRégion, estCodeRegion, regionParCode } from '@metier/referentielRegions.js';
import { estCodeSecteur, Secteur, secteurParCode } from '@metier/referentielSecteurs.js';
import { TrancheEffectif, trancheEffectifParCode } from '@metier/referentielTranchesEffectifEtablissement.js';
import type { Utilisateur } from '@metier/utilisateur.js';
import { ProprieteTestRevendiquee } from '@bus/evenements/proprieteTestRevendiquee.js';
import { TestRealise } from '@bus/evenements/testRealise.js';
import { valideLeCorpsJSON } from '@http/corpsJson.js';
import { parametresRepetes } from '@http/parametresRepetes.js';
import { ResultatRechercheEntreprise } from '@infra/adaptateurRechercheEntreprise.js';

import type { ConfigurationServeur } from '../../../configurationServeur.js';
import { corpsVide } from '../../../http/corpsVide.js';
import { schemaRessourceResultatsDeTest } from './ressourceResultatsDeTest.schema.js';

type PrésentationOrganisation = {
  region?: {
    libelle: string;
    code: CodeRégion;
  };
  secteur?: Secteur;
  trancheEffectif?: TrancheEffectif;
};

const présentationOrganisation = (
  résulatTest: RésultatTestMaturité,
  résultatRechercheOrganisation?: ResultatRechercheEntreprise
): PrésentationOrganisation | undefined => {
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

export const apiMaturité = ({
  adaptateurEnvironnement,
  adaptateurRechercheEntreprise,
  busEvenements,
  entrepôtRésultatTestMaturité,
  entrepotSessionDeGroupe,
  generateurCodeSessionDeGroupe,
}: ConfigurationServeur) => ({
  dernierRésultat: async (utilisateur?: Utilisateur) => {
    if (!utilisateur) return new Response('Not Found', { status: 404 });
    const résultat = await entrepôtRésultatTestMaturité.dernierPourUtilisateur(utilisateur);
    if (!résultat) return new Response('Not Found', { status: 404 });

    const organisation = await adaptateurRechercheEntreprise.rechercheOrganisation(utilisateur.siretEntite, null);
    return Response.json({
      reponses: résultat.reponses,
      dateRealisation: résultat.dateRealisation,
      idNiveau: résultat.niveau(),
      organisation: présentationOrganisation(résultat, organisation),
    });
  },
  résultats: async (utilisateur?: Utilisateur) => {
    if (!utilisateur) return new Response('Internal Server Error', { status: 500 });
    const résultats = await entrepôtRésultatTestMaturité.pourUtilisateur(utilisateur);

    return Response.json(
      résultats.map((résultat) => ({
        id: résultat.id,
        niveau: résultat.niveau(),
        dateRealisation: résultat.dateRealisation,
        reponses: résultat.reponses,
      }))
    );
  },
  enregistreRésultat: async (requête: Request, utilisateur?: Utilisateur) => {
    const validation = await valideLeCorpsJSON(requête, schemaRessourceResultatsDeTest);
    if ('erreur' in validation) return validation.erreur;
    const { tailleOrganisation, region, secteur, reponses, codeSessionGroupe } = validation.données;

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

    return Response.json({ id: résultat.id }, { status: 201 });
  },
  revendiqueRésultat: async (requête: Request, id: string, utilisateur?: Utilisateur) => {
    const validation = await valideLeCorpsJSON(requête, corpsVide);
    if ('erreur' in validation) return validation.erreur;

    const résultat = await entrepôtRésultatTestMaturité.parId(id);
    if (!résultat) return new Response('Not Found', { status: 404 });
    if (!utilisateur) return new Response('Internal Server Error', { status: 500 });
    if (résultat.utilisateur?.email && résultat.utilisateur.email !== utilisateur.email) {
      return new Response('Forbidden', { status: 403 });
    }
    if (résultat.utilisateur?.email === utilisateur.email) return new Response('OK');

    await résultat.revendiquePropriete(utilisateur, adaptateurRechercheEntreprise);
    await entrepôtRésultatTestMaturité.metsÀjour(résultat);
    await busEvenements.publie(new ProprieteTestRevendiquee({ utilisateur, idResultatTest: résultat.id }));
    return new Response('OK');
  },
  répartition: async (paramètres: URLSearchParams) => {
    const { secteur, region, tailleOrganisation } = parametresRepetes(paramètres);
    const codeSecteur = typeof secteur === 'string' && estCodeSecteur(secteur) ? secteur : undefined;
    const codeRegion = typeof region === 'string' && estCodeRegion(region) ? region : undefined;
    const tranche = trancheEffectifParCode(typeof tailleOrganisation === 'string' ? tailleOrganisation : undefined);
    const résultats = await entrepôtRésultatTestMaturité.parFiltresEnOmettantUtilisateur({
      codeSecteur,
      codeRegion,
      codeTrancheEffectif: tranche.code === 'NN' ? undefined : tranche.code,
    });
    if (résultats.length < adaptateurEnvironnement.repartition.nombreMinimumDeResultats()) {
      return new Response(null, { status: 204 });
    }
    return Response.json(new RepartitionResultatsTest(résultats).calculeRepartitionParNiveau());
  },
  créeSession: async (requête: Request) => {
    const validation = await valideLeCorpsJSON(requête, corpsVide);
    if ('erreur' in validation) return validation.erreur;
    const session = await SessionDeGroupe.cree(generateurCodeSessionDeGroupe);
    await entrepotSessionDeGroupe.ajoute(session);
    return Response.json(
      {
        code: session.code,
        lienParticipant: `${adaptateurEnvironnement.urlBaseMSC()}/test-maturite?session-groupe=${session.code}`,
      },
      { status: 201 }
    );
  },
  vérifieSession: async (code: string) => {
    const session = await entrepotSessionDeGroupe.parCode(code);
    return session ? new Response('OK') : new Response('Not Found', { status: 404 });
  },
  résultatsSession: async (code: string) => {
    const session = await entrepotSessionDeGroupe.parCode(code);
    if (!session) return new Response('Not Found', { status: 404 });
    return Response.json(await session.resultatSession(entrepôtRésultatTestMaturité));
  },
});
