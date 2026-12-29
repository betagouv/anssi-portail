<script lang="ts">
  import Accordeon from '@ui/Accordeon.svelte';
  import Bouton from '@ui/Bouton.svelte';
  import CaseACocher from '@ui/CaseACocher.svelte';
  import ChampTexte from '@ui/ChampTexte.svelte';
  import { détecteMédia, requêteMédiaÀPartirDeSm } from '@utils/rendu.svelte';

  import ChampTexteLong from '../../ui/ChampTexteLong.svelte';
  import AjoutEnLigne from '../composants/AjoutEnLigne.svelte';
  import CarteFormulaire from '../composants/CarteFormulaire.svelte';
  import ListeCasesACocher from '../composants/ListeCasesACocher.svelte';
  import type { EtatPssi } from '../etat/etatPssi.svelte';
  import { politiquesSécurité } from '../referentiels/politiques';

  type Props = {
    état: EtatPssi;
  };

  const { état }: Props = $props();
  const àPartirDeSm = détecteMédia(requêteMédiaÀPartirDeSm);

  const { objectifs } = $derived(état.données);

  let idPolitiqueOuverte: string | undefined = $state();

  const ajoutePolitique = (intitulé: string) => {
    const index = état.ajoutePolitiquePersonnalisée(intitulé);
    if (index === undefined) return false;
    idPolitiqueOuverte = objectifs.politiquesPersonnalisées[index].id;
    return true;
  };
</script>

<p class="introduction">
  Décrivez la stratégie de votre organisation et les objectifs qu'elle poursuit en matière de sécurité numérique.
</p>

<CarteFormulaire titre="Stratégie de l’organisation et objectifs stratégiques">
  <ChampTexteLong
    id="strategie"
    libelle="Stratégie globale de l’organisation"
    sousTitre="Décrivez vos missions, priorités et projets. Précisez leur dépendance au numérique."
    lignes={4}
    bind:valeur={objectifs.stratégie}
  />
  <ListeCasesACocher
    taille="sm"
    id="objectifs-strategiques"
    légende="Sélectionnez vos objectifs stratégiques en matière de sécurité numérique"
    aide="Ils traduisent les priorités retenues, en cohérence avec la stratégie globale de votre organisation. Ajoutez un objectif si nécessaire."
    aideSaisie="Ex.&nbsp;: accompagner l’ouverture de nouveaux services en ligne sans dégrader le niveau de sécurité"
    libelléAjout="Ajouter un objectif"
    libelléNouveau="Nouvel objectif stratégique"
    bind:éléments={objectifs.objectifs}
  />
</CarteFormulaire>

<CarteFormulaire titre="Politique de sécurité">
  <p class="introduction-carte">
    Pour chaque thème, cochez les règles que votre organisation retient et ajoutez vos précisions. Seules les règles
    cochées figurent dans la PSSI.
  </p>

  <div class="accordeons">
    {#each politiquesSécurité as politique, indexPolitique (politique.id)}
      {const sélection = $derived(objectifs.politiques[politique.id])}
      <Accordeon id={`politique-${politique.id}`} libelle={politique.titre} estOuvert={indexPolitique === 0}>
        <div class="contenu-accordeon">
          <fieldset>
            <p class="aide texte-mention-xs">{politique.aide}</p>
            <legend>Règles retenues</legend>
            {#each politique.règles as règle, indexRègle (indexRègle)}
              <CaseACocher
                id={`politique-${politique.id}-regle-${indexRègle}`}
                libellé={règle}
                taille="sm"
                bind:coché={sélection.règlesRetenues[indexRègle]}
              />
            {/each}
          </fieldset>
          <ChampTexteLong
            id={`politique-${politique.id}-precisions`}
            libelle="Précisions propres à votre organisation"
            aideSaisie="Ex.&nbsp;: sauvegarde quotidienne chez l’hébergeur, copie mensuelle sur disque hors ligne"
            lignes={2}
            bind:valeur={sélection.précisions}
          />
        </div>
      </Accordeon>
    {/each}

    {#each objectifs.politiquesPersonnalisées as politique, index (politique.id)}
      <Accordeon
        id={`politique-personnalisee-${politique.id}`}
        libelle={politique.intitulé || 'Nouvelle politique'}
        estOuvert={politique.id === idPolitiqueOuverte}
      >
        <div class="politique-personnalisee">
          <div class="suppression">
            <Bouton
              type="secondaire"
              taille="md"
              libelle="Supprimer"
              titre={`Supprimer la politique\u00a0: ${politique.intitulé || 'Nouvelle politique'}`}
              icone="delete-bin-line"
              iconeSeule={àPartirDeSm.correspond}
              surClic={() => état.retirePolitiquePersonnalisée(index)}
            />
          </div>
          <div class="contenu-accordeon">
            <ChampTexte
              id={`politique-personnalisee-${politique.id}-intitule`}
              nom={`politique-personnalisee-${politique.id}-intitule`}
              libelle="Intitulé de la politique"
              aideSaisie="Ex.&nbsp;: Chiffrement des postes de travail"
              bind:valeur={politique.intitulé}
            />
            <ChampTexteLong
              id={`politique-personnalisee-${politique.id}-regles`}
              libelle="Règles retenues"
              sousTitre="Rédigez les règles que votre organisation s’engage à appliquer, une par ligne."
              lignes={4}
              bind:valeur={politique.règles}
            />
          </div>
        </div>
      </Accordeon>
    {/each}
  </div>

  <AjoutEnLigne
    id="nouvelle-politique"
    libelléBouton="Ajouter une politique de sécurité"
    libelléChamp="Intitulé de la politique"
    aideSaisie="Ex.&nbsp;: Chiffrement des postes de travail"
    surAjout={ajoutePolitique}
  />
</CarteFormulaire>

<style lang="scss">
  @use '../../../../assets/styles/responsive.scss' as *;

  .introduction {
    font-weight: bold;
    margin: 0;
  }

  .introduction-carte {
    margin: 0;
  }

  .accordeons {
    display: flex;
    flex-direction: column;
  }

  .contenu-accordeon {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .politique-personnalisee {
    display: grid;
    grid-template-areas: 'suppression' 'champs';
    grid-template-columns: minmax(0, 1fr);
    gap: 1rem;

    @include a-partir-de(sm) {
      grid-template-areas: 'champs suppression';
      grid-template-columns: minmax(0, 1fr) auto;
    }

    .contenu-accordeon {
      grid-area: champs;
    }
  }

  .suppression {
    grid-area: suppression;
    display: flex;
    justify-content: flex-end;
  }

  .texte-mention-xs {
    margin: 0;
  }

  fieldset {
    border: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  legend {
    color: var(--text-label-grey);
    padding: 0;
    margin-bottom: 8px;
  }
</style>
