<script lang="ts">
  import Accordeon from '$msc/ui/Accordeon.svelte';
  import type { PropriétésFilAriane } from '$msc/ui/filAriane';
  import Heros from '$msc/ui/Heros.svelte';
  import Lien from '$msc/ui/Lien.svelte';

  import BlocDeCode from './BlocDeCode.svelte';
  import SectionWebCAccordeon from './SectionWebCAccordeon.svelte';

  const urlUiKit = 'https://lab-anssi-ui-kit-prod-s3-assets.cellar-c2.services.clever-cloud.com/2.2.0';
  const urlWebC = 'https://messervicescyber-web-components.cellar-c2.services.clever-cloud.com';
  const codeHead = (nomWebC: string, version = '1.0.0') =>
    [
      `<link rel="stylesheet" href="${urlUiKit}/dsfr-variables.css" />`,
      `<link rel="stylesheet" href="${urlUiKit}/dsfr-icons.css" />`,
      `<script defer src="${urlUiKit}/lab-anssi-ui-kit.iife.js"><\/script>`,
      `<link rel="stylesheet" href="${urlWebC}/${version}/prod/${nomWebC}.css" />`,
      `<script defer src="${urlWebC}/${version}/prod/${nomWebC}.iife.js"><\/script>`,
    ].join('\n');

  const propriétésFilAriane: PropriétésFilAriane = { feuille: 'Intégrer nos dispositifs' };
</script>

<div id="integrer-webc">
  <Heros
    description="Enrichissez votre site avec des outils et services cyber gratuits, simples à intégrer et accessibles à tous."
    format="banniere"
    {propriétésFilAriane}
    theme="clair"
    titre="Intégrer nos dispositifs"
  />

  <dsfr-container>
    <div class="accordeons">
      <Accordeon niveauTitre={2} libelle="Test • Quelle est la maturité cyber de votre organisation&#8239;?">
        <SectionWebCAccordeon
          fichierPhp="mini-test-maturite.php"
          lienDémo="https://messervicescyber-web-components.cellar-c2.services.clever-cloud.com/1.0.1/demo/mini-test-maturite.php"
          lienProd="https://messervicescyber-web-components.cellar-c2.services.clever-cloud.com/1.0.1/prod/mini-test-maturite.php"
          nomDuWebComponent="lab-anssi-mini-test-maturite"
          codeHead={codeHead('mini-test-maturite')}
        />
      </Accordeon>
      <Accordeon
        niveauTitre={2}
        libelle="Test • Cyber&ZeroWidthSpace;attaques&nbsp;: saurez-vous démêler le vrai du faux&#8239;?"
      >
        <SectionWebCAccordeon
          fichierPhp="mini-test-vrai-faux.php"
          lienDémo="https://messervicescyber-web-components.cellar-c2.services.clever-cloud.com/1.0.1/demo/mini-test-vrai-faux.php"
          lienProd="https://messervicescyber-web-components.cellar-c2.services.clever-cloud.com/1.0.1/prod/mini-test-vrai-faux.php"
          nomDuWebComponent="lab-anssi-mini-test-vrai-faux"
          codeHead={codeHead('mini-test-vrai-faux')}
        />
      </Accordeon>
      <Accordeon
        niveauTitre={2}
        libelle="Test • Quels types de cyber&ZeroWidthSpace;attaques peuvent cibler mon organisation&#8239;?"
      >
        <SectionWebCAccordeon
          fichierPhp="mini-test-expostion.php"
          lienDémo="https://messervicescyber-web-components.cellar-c2.services.clever-cloud.com/1.0.1/demo/mini-test-exposition.php"
          lienProd="https://messervicescyber-web-components.cellar-c2.services.clever-cloud.com/1.0.1/prod/mini-test-exposition.php"
          nomDuWebComponent="lab-anssi-mini-test-exposition"
          codeHead={codeHead('mini-test-exposition')}
        />
      </Accordeon>
      <Accordeon
        niveauTitre={2}
        libelle="Test • Hameçonnage&nbsp;: saurez-vous distinguer le mail légitime du faux&#8239;?"
      >
        <SectionWebCAccordeon
          fichierPhp="mini-test-hameconnage.php"
          lienDémo="https://messervicescyber-web-components.cellar-c2.services.clever-cloud.com/1.0.1/demo/mini-test-hameconnage.php"
          lienProd="https://messervicescyber-web-components.cellar-c2.services.clever-cloud.com/1.0.1/prod/mini-test-hameconnage.php"
          nomDuWebComponent="lab-anssi-mini-test-hameconnage"
          codeHead={codeHead('mini-test-hameconnage')}
        />
      </Accordeon>
      <Accordeon
        niveauTitre={2}
        libelle="Test • Réflexes Cyber&nbsp;: comment réagirez-vous en cas de cyber&shy;attaque&#8239;?"
      >
        <SectionWebCAccordeon
          fichierPhp="mini-test-reflexes-cyber.php"
          lienDémo="https://messervicescyber-web-components.cellar-c2.services.clever-cloud.com/1.0.1/demo/mini-test-reflexes-cyber.php"
          lienProd="https://messervicescyber-web-components.cellar-c2.services.clever-cloud.com/1.0.1/prod/mini-test-reflexes-cyber.php"
          nomDuWebComponent="lab-anssi-mini-test-reflexes-cyber"
          codeHead={codeHead('mini-test-reflexes-cyber')}
        />
      </Accordeon>
      <Accordeon niveauTitre={2} libelle="Demande de diagnostic cyber">
        <SectionWebCAccordeon
          fichierPhp="demande-diag.php"
          lienDémo="https://messervicescyber-web-components.cellar-c2.services.clever-cloud.com/1.1.3/demo/demande-diag.php"
          lienProd="https://messervicescyber-web-components.cellar-c2.services.clever-cloud.com/1.1.3/prod/demande-diag.php"
          nomDuWebComponent="lab-anssi-demande-diagnostic"
          codeHead={codeHead('demande-diag', '1.1.2')}
        />

        <p>Pour ajouter un SIRET d’aidant, utile pour flécher la demande d’aide&nbsp;:</p>
        <BlocDeCode
          code="<lab-anssi-demande-diagnostic siret-aidant=&quot;01234...&quot;></lab-anssi-demande-diagnostic>"
        />
      </Accordeon>
    </div>
    <div class="contactez-nous">
      <p>Vous rencontrez des difficultés&#8239;?&nbsp;</p>
      <Lien href="https://aide.messervices.cyber.gouv.fr/fr/?chat=ouvert" libelle="contactez-nous" />
    </div>
  </dsfr-container>
</div>

<style lang="scss">
  @use '../../../../front/assets/styles/responsive' as *;
  @use '../../../../front/assets/styles/grille' as *;
  dsfr-container {
    display: flex;
    flex-direction: column;
    padding: 3rem 0;

    .accordeons {
      margin-inline: auto;
      @include a-partir-de(lg) {
        max-width: taille-pour-colonnes(8);
      }
    }

    .contactez-nous {
      display: flex;
      flex-wrap: wrap;
      margin-inline: auto;
      margin-top: 2.5rem;

      @include a-partir-de(lg) {
        max-width: taille-pour-colonnes(8);
      }
      p {
        margin: 0;
      }
    }
  }
</style>
