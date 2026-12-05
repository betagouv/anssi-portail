<script lang="ts">
  import { onMount } from 'svelte';

  import axios from '@anssi-portail/axios';

  import { aseptiseHtml } from '@plateforme/aseptisationDuHtml';
  import { enPropriétéWebC } from '@plateforme/webComponent';
  import { calculeIdNiveau } from '$lib/niveaux-maturite/calculeIdNiveau';
  import { utiliseProfil } from '$lib/profils/profil.store';
  import Alerte from '$lib/ui/Alerte.svelte';
  import Bouton from '$lib/ui/Bouton.svelte';
  import EnteteAutonome from '$lib/ui/EnteteAutonome.svelte';
  import Etapier from '$lib/ui/Etapier.svelte';
  import Lien from '$lib/ui/Lien.svelte';

  import IntroductionTestMaturite from './IntroductionTestMaturite.svelte';
  import ResultatsTestMaturite from './ResultatsTestMaturite.svelte';
  import { enregistreIdResultatTestPourRevendication } from './resultatTest';
  import SelectRegion from './SelectRegion.svelte';
  import SelectSecteurActivite from './SelectSecteurActivite.svelte';
  import SelectTailleOrganisation from './SelectTailleOrganisation.svelte';
  import { questionnaireStore, resultatsQuestionnaire } from './stores/questionnaire.store';
  import { etapesTestMaturite } from './TestMaturite.donnees';

  const profil = utiliseProfil();

  interface Props {
    mode?: 'autonome';
    nombreOrganisations?: number;
    sessionInitiale?: { code: string; organisateur: boolean; existe: boolean };
    urlBase?: string;
    navigue?: (
      destination: 'ma-maturite' | 'session-groupe' | `resultats-session-groupe?code=${string}`
    ) => void | Promise<void>;
  }

  let {
    mode,
    nombreOrganisations,
    sessionInitiale,
    urlBase = '',
    navigue = (destination) => window.location.assign(`/${destination}`),
  }: Props = $props();

  let afficheResultats = $state(false);
  let introFaite = $derived(!!sessionInitiale);

  let secteur = $state('');
  let secteurEnErreur = $state(false);

  let region = $state('');
  let régionEnErreur = $state(false);

  let tailleOrganisation = $state('');
  let tailleOrganisationEnErreur = $state(false);

  questionnaireStore.initialise();

  let reponseCourante: number | null = $state(null);
  let codeSessionGroupe = $derived(sessionInitiale?.code);
  let organisateurSession = $derived(sessionInitiale?.organisateur ?? false);

  let contenuTest: HTMLElement | undefined = $state();

  actualiseReponseCourante();

  function actualiseReponseCourante() {
    reponseCourante = $questionnaireStore.toutesLesReponses[$questionnaireStore.questionCourante];
    if (contenuTest) contenuTest.scrollIntoView({ behavior: 'smooth' });
  }

  function valideReponse() {
    if (reponseCourante === null) return;
    questionnaireStore.reponds(reponseCourante);
    actualiseReponseCourante();
  }

  function reviensEnArriere() {
    questionnaireStore.reviensEnArriere();
    actualiseReponseCourante();
  }

  const lisIdQuestionCourante = (q: number) => etapesTestMaturite[q].id;

  const idQuestionCourante = $derived(lisIdQuestionCourante($questionnaireStore.questionCourante));

  type CreationTest = {
    id: string;
  };

  const valideInformationComplémentaires = () => {
    secteurEnErreur = !secteur;
    régionEnErreur = !region;
    tailleOrganisationEnErreur = !tailleOrganisation;
    return !(secteurEnErreur || régionEnErreur || tailleOrganisationEnErreur);
  };

  async function obtiensResultat() {
    const estValide = valideInformationComplémentaires();
    if (!estValide) {
      return;
    }

    const reponse = await axios.post<CreationTest>(`${urlBase}/api/resultats-test`, {
      reponses: $resultatsQuestionnaire,
      secteur: secteur ? secteur : null,
      region: region ? region : null,
      tailleOrganisation: tailleOrganisation ? tailleOrganisation : null,
      codeSessionGroupe,
    });
    const { id } = reponse.data;
    const estConnecte = mode !== 'autonome' && !!$profil;
    if (estConnecte) {
      await navigue('ma-maturite');
    } else {
      enregistreIdResultatTestPourRevendication(id);
      afficheResultats = true;
    }
  }

  async function afficheResultatSessionGroupe() {
    await navigue(`resultats-session-groupe?code=${codeSessionGroupe}`);
  }

  const montreProposition = $derived.by(() => {
    const avecPropositions = etapesTestMaturite.filter((q) => q.propositions.length > 0);
    return $questionnaireStore.questionCourante < avecPropositions.length;
  });

  onMount(async () => {
    if (sessionInitiale) {
      if (!sessionInitiale.existe) {
        alert('Code de session inconnu, vous allez être redirigé');
        await navigue('session-groupe');
      }
      return;
    }
    if (nombreOrganisations !== undefined) return;
    const parametres = new URLSearchParams(window.location.search);
    codeSessionGroupe = parametres.get('session-groupe') ?? undefined;
    if (codeSessionGroupe) {
      introFaite = true;
      try {
        await axios.get(`/api/sessions-groupe/${codeSessionGroupe}`);
      } catch {
        alert('Code de session inconnu, vous allez être redirigé');
        await navigue('session-groupe');
      }
    }
    organisateurSession = parametres.has('organisateur');
  });

  const enSessionGroupe = $derived(!!codeSessionGroupe);
  const organisateurSessionGroupe = $derived(enSessionGroupe && organisateurSession);
  const moyenne = $derived(
    $questionnaireStore.toutesLesReponses.reduce((accumulateur, réponse) => accumulateur + réponse, 0) /
      $questionnaireStore.toutesLesReponses.length
  );
  const idNiveau = $derived(calculeIdNiveau(moyenne));
</script>

{#if afficheResultats}
  <ResultatsTestMaturite {idNiveau} {mode} {urlBase} />
{:else if introFaite}
  <dsfr-container class="test-maturite">
    {#if mode === 'autonome'}
      <EnteteAutonome {urlBase} />
    {:else}
      <div class="lien-retour">
        <Lien href="/" libelle="Retour à l'accueil" icone="arrow-go-back-line"></Lien>
      </div>
      <h1 class="titre-masque">Quelle est la maturité cyber de votre organisation&#8239;?</h1>
    {/if}
    {#if organisateurSessionGroupe}
      <div class="alerte-organisateur">
        <Alerte type="information" taille="md" titre="">
          En tant qu’organisateur, vos réponses ne seront pas enregistrées ni prises en compte dans les résultats du
          groupe.
        </Alerte>
      </div>
    {/if}
    <div class="contenu-test" bind:this={contenuTest}>
      <div class="formulaire">
        <Etapier
          etapeCourante={$questionnaireStore.questionCourante + 1}
          nombreEtapes={7}
          titreEtapeCourante={etapesTestMaturite[$questionnaireStore.questionCourante].titre}
          titreEtapeSuivante={etapesTestMaturite[$questionnaireStore.questionCourante + 1]?.titre}
        />
        <hr />
        <h2>
          <!-- eslint-disable-next-line svelte/no-at-html-tags -->
          {@html aseptiseHtml(etapesTestMaturite[$questionnaireStore.questionCourante].question)}
        </h2>

        {#if montreProposition}
          <div class="propositions">
            <dsfr-radios-group
              value={reponseCourante}
              radios={enPropriétéWebC(
                etapesTestMaturite[$questionnaireStore.questionCourante].propositions.map((proposition, index) => {
                  const valeur = index + 1;
                  return {
                    label: `${valeur}. ${proposition}`,
                    id: `radio-${valeur}`,
                    value: valeur,
                  };
                })
              )}
              onvaluechanged={(e: CustomEvent<number>) => {
                reponseCourante = e.detail;
              }}
            ></dsfr-radios-group>
          </div>

          <div class="commandes">
            <Bouton
              desactive={$questionnaireStore.questionCourante === 0}
              libelle="Précédent"
              surClic={reviensEnArriere}
              type="secondaire"
            />
            <Bouton
              desactive={reponseCourante === null}
              libelle="Question suivante"
              surClic={valideReponse}
              type="primaire"
            />
          </div>
        {:else}
          <div class="informations-complementaires">
            <SelectSecteurActivite
              libelle="Quel est le secteur d’activité de votre organisation&#8239;?"
              bind:secteur
              {urlBase}
              enErreur={secteurEnErreur && !secteur}
            />
            <SelectRegion
              libelle="Dans quelle région ou quel territoire se trouve votre organisation&#8239;?"
              bind:region
              {urlBase}
              enErreur={régionEnErreur && !region}
            />
            <SelectTailleOrganisation
              libelle="Quelle est la taille de votre organisation&#8239;?"
              bind:tailleOrganisation
              {urlBase}
              enErreur={tailleOrganisationEnErreur && !tailleOrganisation}
            />

            <div class="commandes">
              <Bouton type="secondaire" libelle="Précédent" surClic={reviensEnArriere} />
              {#if organisateurSession}
                <Bouton type="primaire" libelle="Afficher les résultats" surClic={afficheResultatSessionGroupe} />
              {:else}
                <Bouton type="primaire" libelle="Obtenir mon résultat" surClic={obtiensResultat} />
              {/if}
            </div>
          </div>
        {/if}
      </div>
      <div class="illustration" class:autonome={mode === 'autonome'}>
        <img
          src="{urlBase}/assets/images/test-maturite/illustration-{idQuestionCourante}.svg"
          width="432"
          height="324"
          alt=""
        />
      </div>
    </div>
  </dsfr-container>
{:else}
  <IntroductionTestMaturite bind:introFaite {mode} {urlBase} {nombreOrganisations} />
{/if}

<style lang="scss">
  @use '../../../styles/responsive' as *;

  .test-maturite {
    @include a-partir-de(lg) {
      padding: 24px 0;
    }
    @include a-partir-de(xl) {
      padding: 48px 0;
    }
  }

  .contenu-test {
    display: flex;
    flex-direction: column;
    gap: 24px;
    margin-bottom: 48px;

    @include a-partir-de(lg) {
      flex-direction: row;
    }
    @include a-partir-de(xl) {
      gap: 48px;
    }
  }

  .formulaire {
    width: 100%;

    h2 {
      font-size: 1.375rem;
      font-weight: bold;
      line-height: 1.75rem;
    }
  }

  .illustration {
    display: none;
    background-color: var(--brown-cafe-creme-975-75);
    border-radius: 8px;

    @include a-partir-de(lg) {
      display: flex;
      flex: 0 0;
      &.autonome {
        align-items: center;
      }
    }

    img {
      padding: 0 27px;
      @include a-partir-de(lg) {
        width: 261px;
      }
      @include a-partir-de(xl) {
        width: 432px;
      }
    }
  }

  .propositions {
    padding: 16px 0;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .commandes {
    display: flex;
    flex-direction: column-reverse;
    gap: 16px;
    text-align: center;
    @include a-partir-de(sm) {
      flex-direction: row;
      align-items: center;
    }
  }

  .titre-masque {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  .informations-complementaires {
    margin-top: 8px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .lien-retour {
    margin-bottom: 48px;
  }

  .alerte-organisateur {
    margin-bottom: 2rem;
  }

  hr {
    margin-block: 2rem;
    height: 1px;
    border: 0;
    background-color: var(--border-default-grey);
  }
</style>
