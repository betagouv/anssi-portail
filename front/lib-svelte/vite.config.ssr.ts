import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig, type UserConfig } from 'vite';

import { aliasSvelte } from './alias.plugin.ts';
import { emetComposantsAutorisés } from './src/utils/composantsAutorises.plugin.ts';
import { injecteNonce } from './src/utils/injecteNonce.plugin.ts';
import { retireCustomElementUiKit } from './src/utils/retireCustomElementUiKit.plugin.ts';
import { variablesUiKit } from './vite.config.commun.ts';

const rolldownOptions: NonNullable<UserConfig['build']>['rolldownOptions'] = {
  input: {
    'seo-commun': 'src/seo/SeoCommun.svelte',
    'a-propos': 'src/pages-statiques/APropos.svelte',
    accessibilite: 'src/pages-statiques/Accessibilite.svelte',
    securite: 'src/pages-statiques/Securite.svelte',
    'prestataires-labellises': 'src/pages-statiques/prestataires-labellises/PrestatairesLabellises.svelte',
    cgu: 'src/pages-statiques/Cgu.svelte',
    confidentialite: 'src/pages-statiques/Confidentialite.svelte',
    'mentions-legales': 'src/pages-statiques/MentionsLegales.svelte',
    accueil: 'src/accueil/Accueil.svelte',
    'pied-de-page': 'src/ui/PiedDePage.svelte',
    connexion: 'src/connexion/Connexion.svelte',
    inscription: 'src/connexion/Inscription.svelte',
    '403': 'src/ui/403.svelte',
    '404': 'src/ui/404.svelte',
    maintenance: 'src/maintenance/Maintenance.svelte',
    entreprises: 'src/protection/entreprises/PresentationEntreprises.svelte',
    associations: 'src/protection/associations/PresentationAssociations.svelte',
    collectivites: 'src/protection/collectivites/PresentationCollectivites.svelte',
    catalogue: 'src/catalogue/Catalogue.svelte',
    'page-directive-nis2': '/src/nis2/PageNis2.svelte',
    guide: 'src/catalogue/guides/Guide.svelte',
    financements: 'src/financements/Financements.svelte',
    contacts: 'src/contacts/Contacts.svelte',
    article: 'src/article/Article.svelte',
    'fil-ariane': 'src/ui/FilAriane.svelte',
    'test-maturite': 'src/mini-tests/maturite-cyber/questionnaire/TestMaturite.svelte',
    'session-groupe': 'src/mini-tests/maturite-cyber/session-groupe/SessionGroupe.svelte',

    'fiche-item-cyber': 'src/catalogue/items-cyber/ItemCyber.svelte',
    'demande-aide-mon-aide-cyber': 'src/demande-aide-mon-aide-cyber/DemandeAideMAC.svelte',

    'parcours-securisation': 'src/parcours-securisation/LandingParcoursSecurisation.svelte',
    'parcours-cyberdepart': 'src/parcours-securisation/LandingParcoursCyberdepart.svelte',
    'parcours-securisation-complet': 'src/parcours-securisation/LandingParcoursSecurisationComplet.svelte',

    'mini-tests': 'src/mini-tests/MiniTests.svelte',
    'mini-test-vrai-faux': 'src/mini-tests/vrai-faux/LandingVraiFaux.svelte',
    'mini-test-hameconnage': 'src/mini-tests/hameconnage/LandingHameconnage.svelte',
    'mini-test-hameconnage-test': 'src/mini-tests/hameconnage/TestHameconnage.svelte',
    'mini-test-vrai-faux-quiz': 'src/mini-tests/vrai-faux/moteur-de-jeu/QuizVraiFaux.svelte',
    'mini-test-reflexe-cyber': 'src/mini-tests/reflexe-cyber/LandingReflexeCyber.svelte',
    'mini-test-reflexe-cyber-parcours': 'src/mini-tests/reflexe-cyber/moteur-de-jeu/ParcoursReflexeCyber.svelte',
    exposition: 'src/mini-tests/exposition/ExpositionCyberattaques.svelte',
    'conseils-cyber': 'src/conseils-cyber/ConseilsCyber.svelte',
    'integrer-webc': 'src/integration-webc/IntegrerWebC.svelte',
    'entete-site': 'src/ui/EnteteSite.svelte',
    'creation-compte': 'src/creation-compte/CreationCompte.svelte',
    'abonnement-infolettre': 'src/abonnement-infolettre/AbonnementInfolettre.svelte',
    'simulateur-nis2': 'src/nis2-simulateur/SimulateurNis2.svelte',
    observatoire: 'src/observatoire/Observatoire.svelte',
    statistiques: 'src/statistiques/Statistiques.svelte',
    'niveaux-maturite': 'src/niveaux-maturite/NiveauxMaturite.svelte',
  },
  output: {
    entryFileNames: `assets/[name].js`,
    assetFileNames: `assets/[name].[ext]`,
  },
  external: [
    'svelte',
    /^svelte\//, // couvre svelte/internal/server, svelte/store, etc.
  ],
};

// https://vite.dev/config/
export const configSsr: UserConfig = {
  define: variablesUiKit,
  plugins: [
    retireCustomElementUiKit(),
    svelte({
      compilerOptions: {
        css: 'injected',
      },
    }),
    injecteNonce(),
    aliasSvelte(),
    emetComposantsAutorisés(
      Object.keys(rolldownOptions?.input ?? {}),
      '../../back/src/infra/enrichissement/composantsAutorises.genere.ts'
    ),
  ],
  build: {
    ssr: true,
    cssCodeSplit: false,
    outDir: 'dist/serveur',
    rolldownOptions,
  },
} as const;

export default defineConfig(configSsr);
