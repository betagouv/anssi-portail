import { AdaptateurEmail } from '@metier/adaptateurEmail.js';
import { EntrepotFavori } from '@metier/entrepotFavori.js';
import { MessagerieInstantanee } from '@metier/messagerieInstantanee.js';
import { AdaptateurHachage } from '@infra/adaptateurHachage.js';
import { AdaptateurHorloge } from '@infra/adaptateurHorloge.js';
import { AdaptateurJournal } from '@infra/adaptateurJournal.js';

import { BusEvenements } from './busEvenements.js';
import { consigneRetourAvisMesureDonne } from './consigneAvisMesureDonne.js';
import { consigneAvisParcoursDonné } from './consigneAvisParcoursDonne.js';
import { consigneAvisUtilisateurDonne } from './consigneAvisUtilisateurDonne.js';
import { consigneBadgeCyberdépartDébloqué } from './consigneBadgeCyberdepartDebloque.js';
import { consigneCampagneDeSensibilisationTéléchargée } from './consigneCampagneDeSensibilisationTelechargee.js';
import { consigneCompteCree } from './consigneCompteCree.js';
import { consigneMAJFavorisUtilisateur } from './consigneMAJFavorisUtilisateur.js';
import { consigneMesureConsultee } from './consigneMesureConsultee.js';
import { consigneMesurePriseEnCompte } from './consigneMesurePriseEnCompte.js';
import { consigneModuleTerminé } from './consigneModuleTermine.js';
import { consigneOutilTéléchargé } from './consigneOutilTelecharge.js';
import { consigneParcoursAllégéTerminé } from './consigneParcoursAllegeTermine.js';
import { consigneParcoursChangé } from './consigneParcoursChange.js';
import { consigneParcoursCompletTerminé } from './consigneParcoursCompletTermine.js';
import { consigneParcoursRejoint } from './consigneParcoursRejoint.js';
import { consigneProprieteTestRevendiquee } from './consigneProprieteTestRevendiquee.js';
import { consignePssiTéléchargée } from './consignePssiTelechargee.js';
import { consigneQuestionnaireVraiFauxReponseSoumise } from './consigneQuestionnaireVraiFauxReponseSoumise.js';
import { consigneQuestionnaireVraiFauxTermine } from './consigneQuestionnaireVraiFauxTermine.js';
import { consigneRéflexesCyberReponseSoumise } from './consigneReflexesCyberReponseSoumise.js';
import { consigneRéflexesCyberTerminé } from './consigneReflexesCyberReponseTermine.js';
import { consigneRetourArticleDonné } from './consigneRetourArticleDonne.js';
import { consigneRetourExperienceDonne } from './consigneRetourExperienceDonne.js';
import { consigneRetourMiniTestDonné } from './consigneRetourMiniTestDonne.js';
import { consigneRetourOutilDonné } from './consigneRetourOutilDonne.js';
import { consigneSimulationNis2Terminee } from './consigneSimulationNis2Terminee.js';
import { consigneTestExpositionRealise } from './consigneTestExpositionRealise.js';
import { consigneTestHameconnageReponseSoumise } from './consigneTestHameconnageReponseSoumise.js';
import { consigneTestHameconnageTermine } from './consigneTestHameconnageTermine.js';
import { consigneTestRealise } from './consigneTestRealise.js';
import { consigneUtilisateurConnecte } from './consigneUtilisateurConnecte.js';
import { creeContactBrevo } from './creeContactBrevo.js';
import { envoieEmailCreationCompte } from './envoieEmailCreationCompte.js';
import { AvisMesureDonne } from './evenements/avisMesureDonne.js';
import { AvisParcoursDonné } from './evenements/avisParcoursDonne.js';
import { AvisUtilisateurDonne } from './evenements/avisUtilisateurDonne.js';
import { BadgeCyberdépartDébloqué } from './evenements/badgeCyberdepartDebloque.js';
import { CampagneDeSensibilisationTéléchargée } from './evenements/campagneDeSensibilisationTelechargee.js';
import { CompteCree } from './evenements/compteCree.js';
import { MesureConsultee } from './evenements/mesureConsultee.js';
import { MesurePriseEnCompte } from './evenements/mesurePriseEnCompte.js';
import { ModuleTermine } from './evenements/moduleTermine.js';
import { OutilTéléchargé } from './evenements/outilTelecharge.js';
import { ParcoursAllégéTerminé } from './evenements/parcoursAllegeTermine.js';
import { ParcoursChangé } from './evenements/parcoursChange.js';
import { ParcoursCompletTerminé } from './evenements/parcoursCompletTermine.js';
import { ParcoursRejoint } from './evenements/parcoursRejoint.js';
import { ProprieteTestRevendiquee } from './evenements/proprieteTestRevendiquee.js';
import { PssiTéléchargée } from './evenements/pssiTelechargee.js';
import { QuestionnaireVraiFauxRéponseSoumise } from './evenements/questionnaireVraiFauxReponseSoumise.js';
import { QuestionnaireVraiFauxTerminé } from './evenements/questionnaireVraiFauxTermine.js';
import { RetourArticleDonné } from './evenements/retourArticleDonne.js';
import { RetourExperienceDonne } from './evenements/retourExperienceDonne.js';
import { RetourMiniTestDonné } from './evenements/retourMiniTestDonne.js';
import { RetourOutilDonné } from './evenements/retourOutilDonne.js';
import { SimulationNis2Terminee } from './evenements/simulationNis2Terminee.js';
import { SimulationRéflexesCyberRéponseSoumise } from './evenements/simulationReflexesCyberReponseSoumise.js';
import { SimulationRéflexesCyberTerminé } from './evenements/simulationReflexesCyberTermine.js';
import { TestExpositionRéalisé } from './evenements/TestExpositionRealise.js';
import { TestHameçonnageRéponseSoumise } from './evenements/testHameconnageReponseSoumise.js';
import { TestHameçonnageTerminé } from './evenements/testHameconnageTermine.js';
import { TestRealise } from './evenements/testRealise.js';
import { UtilisateurConnecte } from './evenements/utilisateurConnecte.js';
import { MiseAJourFavorisUtilisateur } from './miseAJourFavorisUtilisateur.js';
import { notifieCommentaireAvisMesureDonneDansMessagerie } from './notifieCommentaireAvisMesureDonneDansMessagerie.js';
import { notifieUnRetourNégatifSurArticle } from './notifieRetourNegatifSurArticle.js';
import { notifieUnRetourNégatifSurMiniTest } from './notifieRetourNegatifSurMiniTest.js';
import { notifieUnRetourNégatifSurOutil } from './notifieRetourNegatifSurOutil.js';

export const cableTousLesAbonnes = ({
  busEvenements,
  adaptateurEmail,
  adaptateurJournal,
  adaptateurHorloge,
  adaptateurHachage,
  entrepotFavori,
  messagerieInstantanee,
}: {
  busEvenements: BusEvenements;
  adaptateurEmail: AdaptateurEmail;
  adaptateurJournal: AdaptateurJournal;
  adaptateurHorloge: AdaptateurHorloge;
  adaptateurHachage: AdaptateurHachage;
  entrepotFavori: EntrepotFavori;
  messagerieInstantanee: MessagerieInstantanee;
}) => {
  busEvenements.abonne(
    TestRealise,
    consigneTestRealise({
      adaptateurJournal,
      adaptateurHorloge,
    })
  );
  busEvenements.abonne(
    TestExpositionRéalisé,
    consigneTestExpositionRealise({
      adaptateurJournal,
      adaptateurHorloge,
      adaptateurHachage,
    })
  );
  busEvenements.abonne(
    ProprieteTestRevendiquee,
    consigneProprieteTestRevendiquee({
      adaptateurJournal,
      adaptateurHorloge,
      adaptateurHachage,
    })
  );
  busEvenements.abonnePlusieurs(CompteCree, [
    envoieEmailCreationCompte({
      adaptateurEmail,
    }),
    creeContactBrevo({
      adaptateurEmail,
    }),
    consigneCompteCree({
      adaptateurJournal,
      adaptateurHorloge,
      adaptateurHachage,
    }),
  ]);
  busEvenements.abonne(
    MiseAJourFavorisUtilisateur,
    consigneMAJFavorisUtilisateur({
      adaptateurJournal,
      adaptateurHorloge,
      adaptateurHachage,
      entrepotFavori,
    })
  );
  busEvenements.abonne(
    RetourExperienceDonne,
    consigneRetourExperienceDonne({
      adaptateurJournal,
      adaptateurHorloge,
      adaptateurHachage,
    })
  );
  busEvenements.abonne(
    AvisUtilisateurDonne,
    consigneAvisUtilisateurDonne({
      adaptateurJournal,
      adaptateurHorloge,
      adaptateurHachage,
    })
  );

  busEvenements.abonne(
    UtilisateurConnecte,
    consigneUtilisateurConnecte({
      adaptateurJournal,
      adaptateurHorloge,
    })
  );

  busEvenements.abonne(
    SimulationNis2Terminee,
    consigneSimulationNis2Terminee({
      adaptateurJournal,
      adaptateurHorloge,
    })
  );

  busEvenements.abonnePlusieurs(MesureConsultee, [
    consigneMesureConsultee({ adaptateurJournal, adaptateurHorloge, adaptateurHachage }),
    adaptateurEmail.metsÀJourMesureConsultée,
  ]);

  busEvenements.abonnePlusieurs(AvisMesureDonne, [
    consigneRetourAvisMesureDonne({ adaptateurJournal, adaptateurHorloge }),
    notifieCommentaireAvisMesureDonneDansMessagerie({ messagerieInstantanee }),
  ]);

  busEvenements.abonnePlusieurs(MesurePriseEnCompte, [
    consigneMesurePriseEnCompte({ adaptateurJournal, adaptateurHorloge, adaptateurHachage }),
    adaptateurEmail.metsÀJourMesurePriseEnCompte,
  ]);

  busEvenements.abonnePlusieurs(ModuleTermine, [
    consigneModuleTerminé({ adaptateurJournal, adaptateurHorloge, adaptateurHachage }),
    adaptateurEmail.metsÀJourModuleTerminé,
  ]);

  busEvenements.abonnePlusieurs(BadgeCyberdépartDébloqué, [
    consigneBadgeCyberdépartDébloqué({ adaptateurJournal, adaptateurHorloge, adaptateurHachage }),
    adaptateurEmail.metsÀJourBadgeCyberdépartDébloqué,
  ]);

  busEvenements.abonnePlusieurs(ParcoursRejoint, [
    consigneParcoursRejoint({ adaptateurJournal, adaptateurHorloge, adaptateurHachage }),
    adaptateurEmail.metsÀJourParcoursRejoint,
  ]);

  busEvenements.abonnePlusieurs(ParcoursChangé, [
    consigneParcoursChangé({ adaptateurJournal, adaptateurHorloge, adaptateurHachage }),
    adaptateurEmail.metsÀJourParcoursChangé,
  ]);

  busEvenements.abonnePlusieurs(ParcoursAllégéTerminé, [
    consigneParcoursAllégéTerminé({ adaptateurJournal, adaptateurHorloge, adaptateurHachage }),
    adaptateurEmail.metsÀJourParcoursAllégéTerminé,
  ]);

  busEvenements.abonnePlusieurs(ParcoursCompletTerminé, [
    consigneParcoursCompletTerminé({ adaptateurJournal, adaptateurHorloge, adaptateurHachage }),
    adaptateurEmail.metsÀJourParcoursCompletTerminé,
  ]);

  busEvenements.abonnePlusieurs(RetourMiniTestDonné, [
    consigneRetourMiniTestDonné({ adaptateurJournal, adaptateurHorloge }),
    notifieUnRetourNégatifSurMiniTest({ messagerieInstantanee }),
  ]);

  busEvenements.abonnePlusieurs(RetourArticleDonné, [
    consigneRetourArticleDonné({ adaptateurJournal, adaptateurHorloge }),
    notifieUnRetourNégatifSurArticle({ messagerieInstantanee }),
  ]);

  busEvenements.abonne(
    QuestionnaireVraiFauxRéponseSoumise,
    consigneQuestionnaireVraiFauxReponseSoumise({
      adaptateurJournal,
      adaptateurHorloge,
      adaptateurHachage,
    })
  );

  busEvenements.abonne(
    QuestionnaireVraiFauxTerminé,
    consigneQuestionnaireVraiFauxTermine({
      adaptateurJournal,
      adaptateurHorloge,
      adaptateurHachage,
    })
  );

  busEvenements.abonne(
    SimulationRéflexesCyberRéponseSoumise,
    consigneRéflexesCyberReponseSoumise({
      adaptateurJournal,
      adaptateurHorloge,
      adaptateurHachage,
    })
  );

  busEvenements.abonne(
    SimulationRéflexesCyberTerminé,
    consigneRéflexesCyberTerminé({
      adaptateurJournal,
      adaptateurHorloge,
      adaptateurHachage,
    })
  );

  busEvenements.abonne(
    TestHameçonnageRéponseSoumise,
    consigneTestHameconnageReponseSoumise({
      adaptateurJournal,
      adaptateurHorloge,
      adaptateurHachage,
    })
  );

  busEvenements.abonne(
    TestHameçonnageTerminé,
    consigneTestHameconnageTermine({
      adaptateurJournal,
      adaptateurHorloge,
      adaptateurHachage,
    })
  );

  busEvenements.abonne(
    OutilTéléchargé,
    consigneOutilTéléchargé({
      adaptateurJournal,
      adaptateurHorloge,
      adaptateurHachage,
    })
  );

  busEvenements.abonnePlusieurs(RetourOutilDonné, [
    consigneRetourOutilDonné({ adaptateurJournal, adaptateurHorloge }),
    notifieUnRetourNégatifSurOutil({ messagerieInstantanee }),
  ]);

  busEvenements.abonne(
    AvisParcoursDonné,
    consigneAvisParcoursDonné({ adaptateurJournal, adaptateurHorloge, adaptateurHachage })
  );

  busEvenements.abonne(
    CampagneDeSensibilisationTéléchargée,
    consigneCampagneDeSensibilisationTéléchargée({ adaptateurJournal, adaptateurHorloge, adaptateurHachage })
  );

  busEvenements.abonne(
    PssiTéléchargée,
    consignePssiTéléchargée({ adaptateurJournal, adaptateurHorloge, adaptateurHachage })
  );
};
