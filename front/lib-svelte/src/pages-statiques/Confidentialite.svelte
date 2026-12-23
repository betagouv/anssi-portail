<script lang="ts">
  import { onMount } from 'svelte';

  import CaseACocher from '@ui/CaseACocher.svelte';
  import Lien from '@ui/Lien.svelte';
  import PageStatique from '@ui/PageStatique.svelte';

  let coché = $state(true);
  const libelléSuivi = 'Vous êtes suivi(e) de manière anonyme. Décochez cette case pour vous exclure du suivi.';
  const libelléExclusion = 'Vous n’êtes actuellement pas suivi(e). Cochez cette case pour ne plus être exclu(e).';
  onMount(() => {
    coché = localStorage.getItem('optOutMatomo') !== 'true';
  });
</script>

<PageStatique titre="Politique de confidentialité" description="En vigueur à partir du 04/03/2025">
  <h2>Qui sommes-nous&#8239;?</h2>
  <p>
    MesServicesCyber est la plateforme pour faciliter l&#39;accès de tous aux services et ressources de l&#39;ANSSI et
    de ses partenaires. Ce service est proposé par le laboratoire d&#39;innovation de l&#39;ANSSI en tant que
    responsable de traitement, en lien avec l&#39;incubateur des services numériques de la DINUM.
  </p>
  <h2>Pourquoi traitons-nous des données à caractère personnel&#8239;?</h2>
  <p>L&#39;ANSSI traite des données identifiantes dans le but de&nbsp;:</p>
  <ul>
    <li>
      Créer un compte pour enregistrer ses services et ressources favoris, sauvegarder le résultat du test de maturité
      en cyber&shy;sécurité, retrouver les différents services ANSSI déjà utilisés&#8239;;
    </li>
    <li>Gérer la liste de diffusion de la lettre d&#39;information de la solution.</li>
    <li>
      Mettre en place un questionnaire à destination des parties prenantes de l'écosystème cyber pour amender le
      catalogue de la plateforme.
    </li>
    <li>Contacter les personnes qui ont participé aux webinaires pour leur partager les évolutions du produit.</li>
  </ul>
  <h2>Quelles sont les données à caractère personnel que nous traitons&#8239;?</h2>
  <ul>
    <li>
      Données de compte&nbsp;: nom, prénom, adresse e-mail professionnelle, profession, numéro de téléphone
      (facultatif)&#8239;;
    </li>
    <li>Données relatives au test de maturité&nbsp;: nom, prénom, adresse e-mail&#8239;;</li>
    <li>Données relatives au questionnaire&nbsp;: nom, prénom, adresse e-mail, numéro de téléphone (facultatif)</li>
    <li>Données relatives à la lettre d&#39;information&nbsp;: nom, prénom, adresse e-mail&#8239;;</li>
    <li>Données relatives aux webinaires&nbsp;: nom, prénom, adresse e-mail&#8239;;</li>
    <li>Données relatives à la traçabilité&nbsp;: logs et adresse IP.</li>
  </ul>
  <h2>Qu&#39;est-ce qui nous autorise à traiter vos données à caractère personnel&#8239;?</h2>
  <p>
    L&#39;ANSSI traite des données à caractère personnel en application de l&#39;exécution de sa mission d&#39;intérêt
    public dont elle est investie en qualité de responsable de traitement, conformément à
    <Lien
      blank
      href="https://eur-lex.europa.eu/eli/reg/2016/679/oj?locale=fr%23d1e1937-1-1"
      libelle="l&#39;article 6-1 e) du RGPD"
      neutre
    />.
  </p>
  <p>
    Cette mission d&#39;intérêt public est mise en œuvre par le
    <Lien
      href="https://www.legifrance.gouv.fr/loda/id/JORFTEXT000020828212"
      blank
      libelle="décret n° 2009-834 du 7 juillet 2009"
      neutre
    />
    portant création d&#39;un service à compétence nationale dénommé &quot;Agence nationale de la sécurité des systèmes d&#39;information&quot;,
    notamment ses articles 3, 4 et 6.
  </p>
  <h2>Pendant combien de temps conservons-nous vos données&#8239;?</h2>
  <table>
    <thead>
      <tr>
        <th>Catégories de données traitées</th>
        <th>Durée de conservation</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td data-label="Catégories de données traitées">Données de compte</td>
        <td data-label="Durée de conservation"> 1 an à compter du dernier contact avec l&#39;Utilisateur </td>
      </tr>
      <tr>
        <td data-label="Catégories de données traitées"> Données relatives à la lettre d&#39;information </td>
        <td data-label="Durée de conservation">
          Pendant toute la durée de l&#39;abonnement, et pendant 6 mois après la désinscription
        </td>
      </tr>
      <tr>
        <td data-label="Catégories de données traitées"> Données relatives à la traçabilité </td>
        <td data-label="Durée de conservation"> Pendant 1 an, conformément à la LCEN </td>
      </tr>
    </tbody>
  </table>
  <h2>Qui peut avoir accès à vos données&#8239;?</h2>
  <p>
    Les destinataires des données à caractère personnel de l&#39;utilisateur sont les personnels de l&#39;ANSSI
    habilités dans l&#39;administration et la gestion du site ou de la lettre d&#39;information.
  </p>
  <h2>Qui nous aide à traiter vos données à caractère personnel&#8239;?</h2>
  <p>
    Certaines données sont envoyées à des sous-traitants, qui agissent pour le compte de l&#39;ANSSI et sur ses
    instructions.
  </p>
  <table>
    <thead>
      <tr>
        <th>Sous-traitant</th>
        <th>Traitement réalisé</th>
        <th>Pays destinataire</th>
        <th>Garanties</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td data-label="Sous-traitant">Clever Cloud</td>
        <td data-label="Traitement réalisé">Hébergement des données</td>
        <td data-label="Pays destinataire">France</td>
        <td data-label="Garanties">
          <Lien
            href="https://www.clever-cloud.com/fr/conditions-generales-dutilisation/accord-de-traitement-des-donnees/"
            blank
            libelle="https://www.clever-cloud.com/fr/conditions-generales-dutilisation/accord-de-traitement-des-donnees/"
            neutre
          />
        </td>
      </tr>
      <tr>
        <td data-label="Sous-traitant">Brevo</td>
        <td data-label="Traitement réalisé"> Gestion de la lettre d&#39;information </td>
        <td data-label="Pays destinataire">France</td>
        <td data-label="Garanties">
          <Lien
            blank
            href="https://www.brevo.com/legal/termsofuse/%23annex"
            libelle="https://www.brevo.com/legal/termsofuse/#annex"
            neutre
          />
        </td>
      </tr>
      <tr>
        <td data-label="Sous-traitant">Crisp</td>
        <td data-label="Traitement réalisé">Outil de support</td>
        <td data-label="Pays destinataire">France</td>
        <td data-label="Garanties">
          <Lien href="https://crisp.chat/fr/privacy/" blank libelle="https://crisp.chat/fr/privacy/" neutre />
        </td>
      </tr>
      <tr>
        <td data-label="Sous-traitant">Tally</td>
        <td data-label="Traitement réalisé"> Outil de mise en place du questionnaire </td>
        <td data-label="Pays destinataire">Belgique</td>
        <td data-label="Garanties">
          <Lien
            blank
            href="https://tally.so/help/data-processing-agreement"
            libelle="https://tally.so/help/data-processing-agreement"
            neutre
          />
        </td>
      </tr>
      <tr>
        <td data-label="Sous-traitant">Livestorm</td>
        <td data-label="Traitement réalisé"> Organisation des webinaires </td>
        <td data-label="Pays destinataire">Irlande</td>
        <td data-label="Garanties">
          <Lien blank href="https://security.livestorm.co/" libelle="https://security.livestorm.co/" neutre />
        </td>
      </tr>
    </tbody>
  </table>
  <h2>Quels sont vos droits&#8239;?</h2>
  <p>Vous disposez des droits suivants&nbsp;:</p>
  <ul>
    <li>
      droit d&#39;information (articles
      <Lien
        blank
        href="https://eur-lex.europa.eu/eli/reg/2016/679/oj?locale=fr%23d1e2207-1-1"
        libelle="13 et 14 du RGPD"
        neutre
      />)&#8239;;
    </li>
    <li>
      droit d&#39;accès (article 15 du
      <Lien href="https://eur-lex.europa.eu/eli/reg/2016/679/oj?locale=fr" blank libelle="RGPD" neutre />),
    </li>
    <li>
      de rectification, de mise à jour et de complétude de vos données (article 16 du
      <Lien href="https://eur-lex.europa.eu/eli/reg/2016/679/oj?locale=fr" blank libelle="RGPD" neutre />)&#8239;;
    </li>
    <li>
      droit à la limitation du traitement de vos données (article 18 du
      <Lien href="https://eur-lex.europa.eu/eli/reg/2016/679/oj?locale=fr" blank libelle="RGPD" neutre />)&#8239;;
    </li>
    <li>
      droit d&#39;opposition (article
      <Lien
        href="https://eur-lex.europa.eu/eli/reg/2016/679/oj?locale=fr%23d1e2849-1-1"
        blank
        libelle="21 RGPD"
        neutre
      />).
    </li>
  </ul>
  <p>Vous pouvez exercer vos droits en contactant l&#39;ANSSI&nbsp;:</p>
  <ul>
    <li>
      par courriel à l&#39;adresse suivante&nbsp;:
      <Lien href="mailto:lab-inno@ssi.gouv.fr" libelle="lab-inno@ssi.gouv.fr" neutre />
    </li>
    <li>
      par courrier postal à l&#39;adresse suivante&nbsp;:
      <address>
        Agence nationale de la sécurité des systèmes d&#39;information<br />
        À l&#39;attention du Lab Inno<br />
        51 boulevard de la Tour-Maubourg<br />
        75007 PARIS 07 SP
      </address>
    </li>
  </ul>
  <p>Pour contacter le délégué à la protection des données&nbsp;:</p>
  <ul>
    <li>
      par courriel&nbsp;: <Lien href="mailto:dpd@pm.gouv.fr" libelle="dpd@pm.gouv.fr" neutre />
    </li>
    <li>
      par courrier postal&nbsp;:
      <address>
        Secrétariat Général du Gouvernement<br />
        À l’attention du délégué à la protection des données (DPD)<br />
        56 rue de Varenne<br />
        75007 Paris
      </address>
    </li>
  </ul>
  <p>
    Puisque ce sont des droits personnels, nous ne traiterons votre demande que si nous sommes en mesure de vous
    identifier. Dans le cas contraire, nous pouvons être amenés à vous demander une preuve de votre identité.
  </p>
  <p>
    Le responsable de traitement s&#39;engage à vous répondre dans un délai raisonnable qui ne dépasse pas 1 mois à
    compter de la réception de votre demande d&#39;exercice de droits.
  </p>
  <p>
    Pour la lettre d&#39;information du service, un lien de désinscription est proposé lors de chaque envoi de la
    lettre.
  </p>
  <p>
    Si l&#39;Utilisateur estime après avoir contacté l&#39;ANSSI que les droits sur ses données n&#39;ont pas été
    respectés, il peut introduire une réclamation auprès de la CNIL.
  </p>
  <p>
    <Lien
      href="https://www.cnil.fr/fr/les-droits-pour-maitriser-vos-donnees-personnelles"
      blank
      libelle="Voir le site de la CNIL pour plus d&#39;informations sur les droits prévus par le RGPD"
      neutre
    />.
  </p>
  <h2>Cookies et traceurs</h2>
  <p>
    Un cookie est un fichier déposé sur votre terminal lors de la visite d&#39;un site. Il a pour objectif de collecter
    des informations relatives à votre navigation et de vous adresser des services adaptés à votre terminal (ordinateur,
    mobile ou tablette).
  </p>
  <p>
    En application de l&#39;article 5-3 de la directive ePrivacy, transposée à l&#39;article 82 de la loi n° 78-17 du 6
    janvier 1978 relative à l&#39;informatique, aux fichiers et aux libertés, les cookies et traceurs suivent deux
    régimes distincts&nbsp;:
  </p>
  <ul>
    <li>
      D&#39;une part, les cookies strictement nécessaires au service ou ayant pour finalité exclusive de faciliter la
      communication par voie électronique, sont dispensés de consentement préalable (article 82 susvisé).
    </li>
    <li>
      D&#39;autre part, les cookies n&#39;étant pas strictement nécessaires au service ou n&#39;ayant pas pour finalité
      exclusive de faciliter la communication par voie électronique, doivent être consentis par l&#39;utilisateur. Ce
      consentement de la personne concernée constitue une base légale au sens du RGPD (article 6-1 a).
    </li>
  </ul>
  <p>
    MesServicesCyber ne dépose que des cookies et traceurs strictement nécessaires au fonctionnement du service et la
    solution de mesure d&#39;audience &quot;Matomo&quot;, configurée en mode &quot;exempté&quot; et ne nécessitant pas
    de recueil du consentement, conformément aux recommandations de la CNIL.
  </p>

  <CaseACocher
    id="consentement-matomo"
    taille="sm"
    bind:coché
    libellé={coché ? libelléSuivi : libelléExclusion}
    surChangement={() => localStorage.setItem('optOutMatomo', String(!coché))}
  />

  <p>Pour en savoir plus sur les cookies&nbsp;:</p>
  <ul>
    <li>
      <Lien
        href="https://www.cnil.fr/fr/cookies-et-autres-traceurs/regles/cookies/que-dit-la-loi"
        blank
        libelle="Cookies et traceurs&nbsp;: que dit la loi&#8239;?"
        neutre
      />
    </li>
    <li>
      <Lien
        href="https://www.cnil.fr/fr/cookies-et-autres-traceurs/comment-se-proteger/maitriser-votre-navigateur"
        blank
        libelle="Cookies&nbsp;: les outils pour les maîtriser"
        neutre
      />
    </li>
  </ul>
  <h2>Annexe – Critères d’éligibilité du catalogue</h2>
  <p>
    Vous représentez une entité publique (État, collectivité territoriale, OPSN) ou une association à but non lucratif
    établie en France, souhaitant agir pour la confiance numérique;
  </p>
  <p>Le dispositif que vous proposez&nbsp;:</p>
  <ul>
    <li>Aide des entités publiques et/ou privées à renforcer leur cyber&shy;sécurité;</li>
    <li>N’est pas exclusivement destiné aux particuliers;</li>
    <li>
      A fait la preuve de sa performance et de son impact (nombre d’utilisations uniques, récurrence, retours
      utilisateurs);
    </li>
    <li>Dispose d’un accès gratuit qui va perdurer;</li>
    <li>Est facilement accessible et simple d’utilisation.</li>
  </ul>
  <p>
    Nous recommandons de proposer des dispositifs Open Source et complets (pas d’évènements éphémères, flyers et
    autres).
  </p>
</PageStatique>

<style lang="scss">
  @use '../../../assets/styles/responsive' as *;

  table {
    @include a-partir-de(sm) {
      border-collapse: collapse;
    }

    thead {
      border: none;
      clip: rect(0 0 0 0);
      height: 1px;
      margin: -1px;
      overflow: hidden;
      padding: 0;
      position: absolute;
      width: 1px;

      @include a-partir-de(sm) {
        width: unset;
        height: unset;
        clip: unset;
        position: unset;
        background-color: #f6f6f6;
        overflow: unset;
      }
    }

    tr {
      display: block;
      border: 1px solid #929292;
      border-bottom: none;
      margin-bottom: 16px;
      position: relative;

      @include a-partir-de(sm) {
        display: table-row;
        border: 1px solid #929292;
      }

      &:after {
        content: '';
        position: absolute;
        background-color: #3a3a3a;
        top: 0;
        left: 50%;
        height: 100%;
        width: 1px;

        @include a-partir-de(sm) {
          display: none;
        }
      }
    }

    td {
      display: grid;
      overflow-wrap: anywhere;
      grid-template-columns: 1fr 1fr;
      padding: 8px 16px;
      column-gap: 32px;
      border-bottom: 1px solid #929292;
      font-size: 0.875rem;
      line-height: 1.5rem;

      @include a-partir-de(sm) {
        display: table-cell;
      }

      @include a-partir-de(lg) {
        overflow-wrap: normal;
      }

      &:before {
        content: attr(data-label);
        font-weight: bold;
        align-self: center;
        @include a-partir-de(sm) {
          display: none;
        }
      }
    }

    @include a-partir-de(sm) {
      td,
      th {
        border: 1px solid #929292;
        padding: 12px 24px;
        text-align: left;
      }
    }
  }

  address {
    font-style: normal;
  }
</style>
