<script lang="ts">
  import type { FormulaireInscription, InformationsProfessionnelles } from '$msc/creation-compte/creationCompte';
  import Alerte from '$msc/ui/Alerte.svelte';
  import Bouton from '$msc/ui/Bouton.svelte';
  import CaseACocher from '$msc/ui/CaseACocher.svelte';
  import ChampTexte from '$msc/ui/ChampTexte.svelte';
  import ControleFormulaire from '$msc/ui/ControleFormulaire.svelte';
  import Etapier from '$msc/ui/Etapier.svelte';
  import Formulaire from '$msc/ui/Formulaire.svelte';
  import SelectionOrganisation from '$msc/ui/formulaire/SelectionOrganisation.svelte';
  import type { Departement, Organisation } from '$msc/ui/formulaire/SelectionOrganisation.types.js';
  import Lien from '$msc/ui/Lien.svelte';
  import { stockageDeSession } from '$msc/utils/stockageDeSession';
  import { onMount } from 'svelte';

  import axios from '@anssi-portail/axios';

  import SelectionDepartement from './SelectionDepartement.svelte';
  import SelectionDomaineSpecialite from './SelectionDomaineSpecialite.svelte';

  let informationsProfessionnelles: InformationsProfessionnelles = $state({
    prenom: '',
    nom: '',
    email: '',
    organisation: { departement: '', nom: '', siret: '' },
    telephone: '',
    domainesSpecialite: [],
  });
  const modeleTelephone = '^0\\d{9}$';
  let departements: Departement[] = $state([]);
  let domaineDeSpécialitéEnErreur = $state<boolean>(false);
  let cguEnErreur = $state<boolean>(false);

  let token: string | undefined = $state();
  const redirectUrl = stockageDeSession.getItem('pagePostConnexion');
  const pageSource = stockageDeSession.getItem('pageSource');
  const campagne = stockageDeSession.getItem('campagne');

  onMount(async () => {
    token = new URLSearchParams(window.location.search).get('token') ?? undefined;
    try {
      informationsProfessionnelles = (
        await axios.get<InformationsProfessionnelles>(`/api/informations-creation-compte?token=${token}`)
      ).data;
    } catch {
      window.location.pathname = '/erreur';
    }
    const reponseDepartements = await axios.get<Departement[]>('/api/annuaire/departements');
    departements = reponseDepartements.data;
  });

  let etapeCourante = $state(1);

  let titreEtape = $derived(
    ['Vos informations professionnelles', 'Vos informations complémentaires', 'Vos consentements'][etapeCourante - 1]
  );

  let formulaireEtape1: Formulaire | undefined = $state();
  let formulaireEtape2: Formulaire | undefined = $state();
  let formulaireEtape3: Formulaire | undefined = $state();

  let tousFormulaires = $derived([formulaireEtape1, formulaireEtape2, formulaireEtape3]);
  let formulaireCourant = $derived(tousFormulaires[etapeCourante - 1]);

  const etapePrecedente = () => {
    if (etapeCourante > 1) etapeCourante--;
  };
  const etapeSuivante = () => {
    if (etapeCourante === 2 && domainesSpecialite.length === 0) {
      domaineDeSpécialitéEnErreur = true;
      return;
    }
    if (formulaireCourant?.estValide() && etapeCourante < 3) {
      etapeCourante++;
    }
  };

  let enCoursEnvoi = $state(false);
  let estEnErreur = $state(false);
  let cguAcceptees = $state(false);

  const valide = async () => {
    if (!formulaireInscription.cguAcceptees) {
      cguEnErreur = true;
      return;
    }
    if (formulaireCourant?.estValide()) {
      try {
        enCoursEnvoi = true;
        await axios.post(
          '/api/utilisateurs',
          {
            ...formulaireInscription,
            token,
          },
          { params: { redirectUrl, pageSource, campagne } }
        );
        window.location.href = '/oidc/connexion';
      } catch {
        estEnErreur = true;
        enCoursEnvoi = false;
      }
    }
  };

  let domainesSpecialite: string[] = $state([]);
  let formulaireInscription: FormulaireInscription = $derived({
    siretEntite: informationsProfessionnelles.organisation?.siret,
    telephone: informationsProfessionnelles.telephone,
    domainesSpecialite,
    cguAcceptees: false,
    infolettreAcceptee: false,
    pixelDeSuiviAccepté: false,
  });

  let departement: Departement | undefined = $state();
  let organisation: Organisation | undefined = $state();

  $effect(() => {
    formulaireInscription.siretEntite = informationsProfessionnelles.organisation?.siret || organisation?.siret;
    formulaireInscription.cguAcceptees = cguAcceptees;
    if (domaineDeSpécialitéEnErreur) {
      domaineDeSpécialitéEnErreur = domainesSpecialite.length === 0;
    }
  });

  let elementSelectionDepartement: SelectionDepartement | undefined = $state();
  const modifieDepartementApresChoixOrganisation = (organisationChoisie: Organisation) => {
    const d = departements.find((d) => d.code === organisationChoisie.departement);
    if (d) {
      elementSelectionDepartement?.choisisDepartement(d);
    }
  };
</script>

<lab-anssi-bandeau-page
  description="Accédez aux services et ressources cyber proposés par l’ANSSI et ses partenaires."
  simple
  titre="Créez votre compte MesServices&#8203;Cyber"
  inverse
></lab-anssi-bandeau-page>
<dsfr-container>
  <div id="creation-compte">
    <div class="creation-compte">
      <div class="contenu-inscription">
        <Etapier {etapeCourante} nombreEtapes={3} titreEtapeCourante={titreEtape} cacheTitreEtapeSuivante />
        <div class="info-champ-obligatoire requis">Champ obligatoire</div>

        {#if etapeCourante === 1}
          <Formulaire classe="formulaire-inscription" bind:this={formulaireEtape1}>
            <div class="contenu-etape">
              <div class="bloc">
                <h1>Votre identité</h1>
                <div>
                  <span class="info-label">Nom&nbsp;:</span>
                  <span class="info-valeur">{informationsProfessionnelles.nom}</span>
                </div>
                <div>
                  <span class="info-label">Prénom&nbsp;:</span>
                  <span class="info-valeur">{informationsProfessionnelles.prenom}</span>
                </div>
                <div>
                  <span class="info-label">Mail professionnel&nbsp;:</span>
                  <span class="info-valeur">{informationsProfessionnelles.email}</span>
                </div>
              </div>
              {#if informationsProfessionnelles.organisation}
                <div class="bloc">
                  <h1>Votre organisation</h1>
                  <div>
                    <span class="info-label">Dénomination légale&nbsp;:</span>
                    <span class="info-valeur">{informationsProfessionnelles.organisation.nom}</span>
                  </div>
                  <div>
                    <span class="info-label">SIRET&nbsp;:</span>
                    <span class="info-valeur">{informationsProfessionnelles.organisation.siret}</span>
                  </div>
                  <div>
                    <span class="info-label">Département de votre organisation&nbsp;:</span>
                    <span class="info-valeur">{informationsProfessionnelles.organisation.departement}</span>
                  </div>
                </div>
              {/if}
            </div>
          </Formulaire>
        {/if}

        {#if etapeCourante === 2}
          <Formulaire classe="formulaire-inscription" bind:this={formulaireEtape2}>
            <div class="contenu-etape">
              {#if !informationsProfessionnelles.organisation}
                <div class="bloc bloc-avec-separateur champs-saisie">
                  <h1>Votre organisation</h1>
                  <ControleFormulaire requis={true} libelle="Département de votre organisation">
                    <SelectionDepartement
                      libelle="Département de votre organisation"
                      bind:valeur={departement}
                      {departements}
                      bind:this={elementSelectionDepartement}
                    />
                  </ControleFormulaire>
                  <ControleFormulaire requis={true} libelle="Nom ou SIRET de votre organisation">
                    <SelectionOrganisation
                      libelle="Nom ou SIRET de votre organisation"
                      bind:valeur={organisation}
                      filtreDepartement={departement}
                      surOrganisationChoisie={modifieDepartementApresChoixOrganisation}
                    />
                  </ControleFormulaire>
                </div>
              {/if}

              <div class="bloc bloc-avec-separateur champs-saisie">
                <h1>Votre identité</h1>
                <div class="telephone">
                  <ChampTexte
                    aideSaisie="Ex&nbsp;: 0XXXXXXXXX"
                    id="telephone"
                    libelle="Téléphone"
                    messageErreur="Le numéro de téléphone doit respecter le format 0000000000."
                    modele={modeleTelephone}
                    nom="telephone"
                    sousTitre="Pour bénéficier d'un accompagnement personnalisé"
                    bind:valeur={formulaireInscription.telephone}
                  />
                </div>
                <ControleFormulaire requis={true} libelle="Domaine de spécialité" groupe>
                  <SelectionDomaineSpecialite
                    id="domaine-specialite"
                    requis
                    bind:valeurs={domainesSpecialite}
                    enErreur={domaineDeSpécialitéEnErreur}
                  />
                </ControleFormulaire>
              </div>
            </div>
          </Formulaire>
        {/if}

        {#if etapeCourante === 3}
          <Formulaire classe="formulaire-inscription" bind:this={formulaireEtape3}>
            <div class="contenu-etape">
              <div class="bloc">
                <div class="case-a-cocher">
                  <CaseACocher
                    id="infolettreAcceptee"
                    nom="infolettreAcceptee"
                    libellé="J'accepte de recevoir la lettre d'information MesServicesCyber."
                    bind:coché={formulaireInscription.infolettreAcceptee}
                  ></CaseACocher>
                </div>
                <div class="case-a-cocher">
                  <CaseACocher
                    id="cguAcceptees"
                    nom="cguAcceptees"
                    bind:coché={cguAcceptees}
                    enErreur={cguEnErreur && !cguAcceptees}
                    messageErreur="Vous devez accepter les conditions générales d'utilisation pour continuer."
                    requis
                  >
                    <span class="requis">
                      J'accepte les&nbsp;<Lien href="/cgu" libelle=" conditions générales d'utilisation" neutre></Lien>
                      de MesServicesCyber
                    </span>
                  </CaseACocher>
                </div>
                <div class="case-a-cocher">
                  <CaseACocher
                    id="pixelDeSuiviAccepte"
                    nom="pixelDeSuiviAccepte"
                    libellé="J'accepte que l'ouverture des emails qui me sont adressés puisse être mesurée afin d'en améliorer la pertinence."
                    bind:coché={formulaireInscription.pixelDeSuiviAccepté}
                  ></CaseACocher>
                </div>
              </div>
            </div>
          </Formulaire>
        {/if}

        <div class="actions">
          <Bouton type="secondaire" libelle="Précédent" surClic={etapePrecedente} desactive={etapeCourante <= 1} />
          {#if etapeCourante === 3}
            <Bouton type="primaire" libelle="Valider" surClic={valide} desactive={enCoursEnvoi} />
          {:else}
            <Bouton type="primaire" libelle="Suivant" surClic={etapeSuivante} />
          {/if}
        </div>

        {#if estEnErreur}
          <div class="alerte-erreur">
            <Alerte type="erreur" taille="md" titre="Impossible de finaliser votre inscription">
              Nous n’avons pas pu finaliser votre inscription. Veuillez réessayer ultérieurement. Si le problème
              persiste,
              <Lien href="https://aide.messervices.cyber.gouv.fr/fr/?chat=ouvert" libelle="contactez le support" />.
            </Alerte>
          </div>
        {/if}
      </div>
    </div>
  </div>
</dsfr-container>

<style lang="scss">
  @use '../../../../front/assets/styles/responsive.scss' as *;
  @use '../../../../front/assets/styles/grille.scss' as *;

  :global(.creation-compte .actions) {
    margin-top: 32px;
  }

  .alerte-erreur {
    margin-top: 32px;
  }

  :global(.creation-compte .actions button) {
    padding: 8px 16px;
    font-size: 1rem;
    line-height: 1.5rem;
    font-weight: 500;
  }

  .creation-compte {
    margin: 3rem auto;
  }

  .contenu-inscription {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    background-color: var(--background-default-grey);
    text-align: left;
    color: #000;

    @include a-partir-de(md) {
      margin: 0 auto;
      max-width: taille-pour-colonnes(8);
    }
    @include a-partir-de(lg) {
      border: 1px solid var(--border-default-grey);
      padding: 3.5rem calc(taille-pour-colonnes(1) + 1.5rem);
    }

    h1 {
      font-size: 1.375rem;
      font-weight: bold;
      margin: 0 0 12px;
      padding: 0;
    }
  }

  .info-valeur {
    font-weight: bold;
  }

  .bloc h1 {
    margin-bottom: 16px;
  }

  .bloc-avec-separateur {
    padding-bottom: 8px;
    border-bottom: solid 1px var(--liseres-fonce);
  }

  .bloc div {
    margin-bottom: 8px;
  }

  .bloc .telephone {
    margin-bottom: 2rem;
  }

  .actions {
    display: flex;
    justify-content: flex-end;
    gap: 16px;
  }

  .contenu-etape {
    display: flex;
    flex-direction: column;
    gap: 32px;
  }

  .info-champ-obligatoire {
    text-align: right;
    font-size: 0.75rem;
    padding-bottom: 1.5rem;
  }

  .requis:before {
    content: '*';
    color: var(--text-default-error);
    margin-right: 4px;
    font-size: 1rem;
  }

  .case-a-cocher {
    background-color: #f6f6f6;
    border-radius: 6px;
    padding: 16px;
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    margin-bottom: 0.5rem;
  }
</style>
