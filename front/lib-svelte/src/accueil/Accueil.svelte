<script lang="ts">
  import PresentationANSSI from '@lab-anssi/ui-kit/composants/vitrines-produits/briques/PresentationANSSI.svelte';

  import { Seo } from '@plateforme/seo';
  import CarrouselDesInterlocuteurs from '@interlocuteurs/CarrouselDesInterlocuteurs.svelte';
  import EquipeBizDev from '@interlocuteurs/EquipeBizDev.svelte';
  import { référence } from '@seo/donneesStructurees';
  import CarrouselTuiles from '@ui/CarrouselTuiles.svelte';
  import Lien from '@ui/Lien.svelte';

  import BarometreSimplifie from './BarometreSimplifie.svelte';
  import HerosAccueil from './HerosAccueil.svelte';
  import ProtegerOrganisation from './ProtegerOrganisation.svelte';
</script>

<Seo donnéesStructurées={({ url }) => ({ type: 'WebPage', entitéPrincipale: référence(url, 'website', '/') })} />

<HerosAccueil />

<ProtegerOrganisation />

<div class="dsfr-container section-accueil nis2 section-deux-colonnes fond-cafe-creme">
  <div class="conteneur">
    <div class="contenu-principal">
      <h2 class="titre fr-h1">NIS 2 arrive. Anticipez dès maintenant.</h2>

      <div class="description">
        <p>
          La directive NIS 2 renforce les exigences de cyber&shy;sécurité pour des milliers d'entreprises et de
          collectivités en France et en Europe.
        </p>
        <p>
          Avec MesServicesCyber, découvrez NIS 2, si votre organisation est concernée et les étapes incontournables.
          Explorez les exigences du Référentiel Cyber France (ReCyF), pensé pour faciliter la mise en conformité avec
          NIS2 et comparez-le avec d’autres standards (ISO, etc.).
        </p>
      </div>

      <Lien apparence="bouton" href="/nis2" libelle="Découvrir la directive NIS2" type="secondaire" taille="lg" />
    </div>

    <div class="contenu-secondaire">
      <figure class="illustration">
        <img src="/assets/images/la-directive-NIS2.svg" alt="" />
      </figure>
    </div>
  </div>
</div>

<div class="dsfr-container section-accueil guides-et-ressources section-deux-colonnes fond-bleu-france">
  <div class="conteneur">
    <div class="contenu-principal">
      <h2 class="titre fr-h1">Les recommandations de l'ANSSI, à portée de main.</h2>
      <p class="description">
        Accédez aux guides de référence de l'ANSSI et posez vos questions cyber à MesQuestionsCyber, l'assistant IA
        conçu pour vous répondre simplement, à tout moment.
      </p>
      <Lien
        apparence="bouton"
        href="/catalogue#guides"
        libelle="Accéder aux guides"
        type="secondaire-inverse"
        taille="lg"
      />
    </div>

    <div class="contenu-secondaire">
      <figure class="illustration">
        <img src="/assets/images/composition-guides-et-ressources.png" alt="" />
      </figure>
    </div>
  </div>
</div>

<div class="dsfr-container section-accueil test-maturite">
  <div class="contenu-section">
    <div class="recapitulatif">
      <hgroup>
        <h2 class="fr-h1">Quelle est la maturité cyber de votre organisation&#8239;?</h2>

        <p class="texte-standard-md">
          La maturité cyber correspond au niveau global de prise en compte des risques numériques dans votre
          organisation.
          <br />
          <br />
          ⏱️
          <strong>5 min. seulement pour obtenir une évaluation indicative</strong>
          et voir où vous vous situez par rapport aux autres organisations ayant déjà réalisé le test de maturité cyber.
        </p>
      </hgroup>
      <div class="actions">
        <Lien
          apparence="bouton"
          libelle="Débuter le test"
          taille="lg"
          icone="arrow-right-circle-fill"
          iconeADroite
          href="/test-maturite"
        />
        <Lien id="lien-session-groupe" href="/session-groupe" libelle="Disponible aussi pour les sessions en groupe" />
      </div>
      <p class="texte-mention-xs">
        La maturité cyber n’est pas une évaluation du niveau de sécurité des systèmes d’information d’une organisation
        mais de sa posture à l’égard des enjeux cyber.
      </p>
    </div>
    <div class="barometre">
      <hgroup>
        <h3 class="fr-h6">Baromètre de la maturité cyber</h3>
        <p class="texte-detail-sm">
          Répartition de la maturité cyber des organisations sur l’ensemble des tests réalisés.
        </p>
      </hgroup>
      <BarometreSimplifie />
    </div>
  </div>
</div>

<div class="dsfr-container section-accueil interlocuteurs fond-bleu-france-850">
  <div class="contenu-interlocuteurs">
    <CarrouselDesInterlocuteurs />
  </div>
</div>

<div class="dsfr-container section-accueil equipe-bizdev fond-cafe-creme">
  <div class="contenu-section">
    <EquipeBizDev />
  </div>
</div>

<div class="dsfr-container section-accueil communaute-msc fond-moutarde">
  <div class="conteneur">
    <div class="conteneur-titre-description">
      <h2 class="fr-h1">Rejoignez la communauté&#8239;!</h2>
      <p class="description">
        Échangez avec vos pairs, découvrez les fonctionnalités en avant-première et participez activement au
        développement des outils.
      </p>
    </div>

    <div class="carrousel">
      <CarrouselTuiles libellé="Rejoignez la communauté&#8239;!">
        <dsfr-card
          title="Échanger"
          has-description
          description="Directement avec vos pairs pour une collaboration facilitée"
          no-link
        >
          <div class="illustration-container" slot="image">
            <span class="illustration bleu">
              <img src="/assets/images/emoji-bulle.svg" alt="" />
            </span>
          </div>
        </dsfr-card>
        <dsfr-card
          title="Découvrir"
          has-description
          description="Les nouvelles fonctionnalités en avant-première"
          no-link
        >
          <div class="illustration-container" slot="image">
            <span class="illustration macaron">
              <img src="/assets/images/emoji-ordinateur.svg" alt="" />
            </span>
          </div>
        </dsfr-card>
        <dsfr-card
          title="Contribuer"
          has-description
          description="Partagez vos besoins et suggestions d'amélioration"
          no-link
        >
          <div class="illustration-container" slot="image">
            <span class="illustration bourgeon">
              <img src="/assets/images/emoji-crayon.svg" alt="" />
            </span>
          </div>
        </dsfr-card>
      </CarrouselTuiles>
    </div>

    <Lien
      apparence="bouton"
      libelle="Rejoindre la communauté"
      type="secondaire"
      href="https://tally.so/r/wa6o22"
      blank
    />
  </div>
</div>

<div class="dsfr-container section-accueil partenaires">
  <h2 class="fr-h1">Ils s'engagent pour Mes&ZeroWidthSpace;Services&ZeroWidthSpace;Cyber</h2>
  <div class="logos">
    <img
      src="/assets/images/logo-afcdp.avif"
      alt="Association Française des Correspondants à la protection des Données à caractère Personnel (AFCDP)"
      width="146"
    />
    <img src="/assets/images/logo-amrf.avif" alt="Association des Maires Ruraux de France (AMRF)" width="136" />
    <img src="/assets/images/logo-anct.svg" alt="Agence Nationale de la Cohésion des Territoires (ANCT)" width="198" />
    <img
      src="/assets/images/logo-cyber-reunion.avif"
      alt="Cyber Réunion - Experts en Cyber&shy;sécurité à La Réunion"
      width="210"
    />
    <img
      src="/assets/images/logo-elipso.avif"
      alt="ELIPSO - Association des fabricants d’emballages plastiques et souples"
      width="154"
    />
    <img src="/assets/images/logo-evolis.avif" alt="EVOLIS - Les acteurs de l’industrie en mouvement" width="180" />
    <img
      src="/assets/images/logo-ficam.avif"
      alt="Fédération des industries du cinéma, de l’audiovisuel et du multimédia (FICAM)"
      width="129"
    />
    <img
      src="/assets/images/logo-gifen.avif"
      alt="Groupement des Industriels Français de l’Energie Nucléaire (GIFEN)"
      width="121"
    />
    <img src="/assets/images/logo-suite-territoriale.svg" alt="La Suite territoriale" width="152" />
    <img
      src="/assets/images/logo-club-dpo.avif"
      alt="Le Club DPO - Communauté d'experts en protection des données"
      width="140"
    />
    <img src="/assets/images/logo-spiil.avif" alt="Syndicat de la Presse Indépendante en Ligne (SPIIL)" width="146" />
    <img
      src="/assets/images/logo-uiccb.avif"
      alt="Union des industries de la construction et du commerce du bois (UICCB)"
      width="175"
    />
    <img
      src="/assets/images/logo-umih.svg"
      alt="Union des Métiers et des Industries de l'Hôtellerie (UMIH)"
      width="110"
    />
    <img
      src="/assets/images/logo-ministere-des-sports.avif"
      alt="Ministère des sports, de la jeunesse et de la vie associative"
      width="150"
    />
  </div>
</div>

<div class="dsfr-container section-accueil anssi fond-cafe-creme">
  <PresentationANSSI />
</div>

<style lang="scss">
  @use '../../../assets/styles/responsive' as *;
  @use '../../../assets/styles/grille' as *;

  .section-accueil {
    padding-block: 6rem;
  }

  .anssi {
    --padding-section: 0;
  }

  .section-deux-colonnes {
    .conteneur {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;

      @include a-partir-de(lg) {
        flex-direction: row;
      }
    }

    .contenu-principal,
    .contenu-secondaire {
      @include a-partir-de(lg) {
        flex: 1;
      }
    }

    figure {
      margin: 0;
    }

    img {
      max-width: 100%;
      height: auto;
    }
  }

  .nis2 {
    .contenu-principal {
      position: relative;

      &::after {
        content: '';
        position: absolute;
        top: -20px;
        left: -35px;
        width: 50px;
        height: 42px;
        display: block;
        background-image: url('/assets/images/motif-titre-petales.svg');
        background-repeat: no-repeat;
      }
    }

    .description {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      margin-block-end: 1.5rem;

      p {
        margin-block: 0;
      }
    }

    .contenu-secondaire {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 10.125rem;

      @media (min-width: 767px) and (max-width: 992px) {
        max-width: 18rem;
      }
    }

    .illustration {
      max-width: 9.875rem;

      @include a-partir-de(lg) {
        max-width: 100%;
      }
    }
  }

  .guides-et-ressources {
    &,
    .titre {
      color: var(--text-inverted-grey);
    }

    .description {
      margin-block: 0 1.5rem;
    }

    .contenu-principal {
      @include a-partir-de(lg) {
        order: 1;
      }
    }

    .illustration {
      margin-inline: auto;
      max-width: 588px;

      @include a-partir-de(lg) {
        max-width: 100%;
      }
    }
  }

  .test-maturite {
    padding-block: 3.5rem;

    background: #f6f6f6;

    @include a-partir-de(lg) {
      padding-block: 6rem;
    }

    .contenu-section {
      display: flex;
      flex-direction: column;
      align-self: stretch;

      @include a-partir-de(lg) {
        gap: 24px;
        flex-direction: row;
      }

      .recapitulatif {
        display: flex;
        flex-direction: column;
        align-self: stretch;

        @include a-partir-de(lg) {
          width: 50%;
        }

        .actions {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 1.5rem;
          margin-bottom: 1.5rem;
        }
      }

      .barometre {
        padding: 24px;
        background-color: var(--background-default-grey);
        border: solid 1px var(--border-default-grey);

        @include a-partir-de(lg) {
          width: 50%;
        }

        .fr-h6 {
          margin-block-end: 0;
        }
      }
    }
  }

  .interlocuteurs {
    padding-block: 3.5rem 0.5rem;

    @include a-partir-de(lg) {
      padding-block: 6rem 3rem;
    }

    .contenu-interlocuteurs {
      @include a-partir-de(lg) {
        max-width: taille-pour-colonnes(10);
        margin-inline: auto;
      }
    }
  }

  .equipe-bizdev {
    background-color: var(--brown-cafe-creme-975, #fbf6ed);
  }

  .communaute-msc {
    .conteneur {
      align-items: center;
      display: flex;
      flex-direction: column;
      gap: 3rem;
    }

    .conteneur-titre-description {
      text-align: center;
      max-width: 588px;
    }

    .description {
      margin-block: 0;
    }

    .carrousel {
      width: 100%;
    }

    dsfr-card {
      min-height: 0;
    }

    .illustration {
      align-items: center;
      border-radius: 0.5rem;
      display: flex;
      height: 5.125rem;
      justify-content: center;
      width: 5.125rem;

      &.bleu {
        background-color: var(--blue-france-925-125);
      }

      &.macaron {
        background-color: var(--pink-macaron-925-125);
      }

      &.bourgeon {
        background-color: var(--green-bourgeon-950-100);
      }

      &-container {
        padding: 1.625rem 1.625rem 0;
      }
    }
  }

  .partenaires {
    background-color: transparent;

    .logos {
      display: flex;
      justify-content: center;
      flex-wrap: wrap;
      align-items: center;
      margin-block: 48px 24px;
      row-gap: 2rem;
      column-gap: 2rem;

      @include a-partir-de(lg) {
        justify-content: space-around;
        column-gap: 3.25rem;
      }
    }
  }
</style>
