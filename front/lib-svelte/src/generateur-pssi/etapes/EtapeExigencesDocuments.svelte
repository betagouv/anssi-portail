<script lang="ts">
  import Accordeon from '@ui/Accordeon.svelte';
  import Bouton from '@ui/Bouton.svelte';
  import ChampTexte from '@ui/ChampTexte.svelte';
  import SelecteurSimple from '@ui/formulaire/SelecteurSimple.svelte';
  import { détecteMédia, requêteMédiaÀPartirDeSm } from '@utils/rendu.svelte';

  import ChampTexteLong from '../../ui/ChampTexteLong.svelte';
  import AjoutEnLigne from '../composants/AjoutEnLigne.svelte';
  import CarteFormulaire from '../composants/CarteFormulaire.svelte';
  import ModaleObligationsNotification from '../composants/ModaleObligationsNotification.svelte';
  import type { EtatPssi } from '../etat/etatPssi.svelte';
  import { libelléStatutVide, statutsDocument } from '../referentiels/documents';

  type Props = {
    état: EtatPssi;
  };

  const { état }: Props = $props();
  const àPartirDeSm = détecteMédia(requêteMédiaÀPartirDeSm);

  const { exigences, organisation } = $derived(état.données);

  const optionsStatut = statutsDocument.map(({ libellé, valeur }) => ({ libelle: libellé, valeur }));

  let idDocumentOuvert: string | undefined = $state();

  const ajouteDocument = (intitulé: string) => {
    const index = état.ajouteDocument(intitulé);
    if (index === undefined) return false;
    idDocumentOuvert = exigences.documents[index].id;
    return true;
  };
</script>

<p class="introduction">Listez les documents associés à votre PSSI et les exigences propres à votre secteur.</p>

<CarteFormulaire titre="Documents associés à la PSSI">
  <p class="introduction-carte">
    Pour chaque politique ou procédure associée, indiquez son statut, sa référence et son emplacement.
  </p>

  <div class="accordeons">
    {#each exigences.documents as document, index (document.id)}
      <Accordeon
        id={`document-${document.id}`}
        libelle={document.intitulé || 'Nouveau document'}
        estOuvert={document.id === idDocumentOuvert}
      >
        <div class="contenu-accordeon">
          <div class="suppression">
            <Bouton
              type="secondaire"
              taille="md"
              libelle="Supprimer"
              titre={`Supprimer le document\u00a0: ${document.intitulé}`}
              icone="delete-bin-line"
              iconeSeule={àPartirDeSm.correspond}
              surClic={() => état.retireDocument(index)}
            />
          </div>
          <div class="trois-colonnes">
            <SelecteurSimple
              id={`document-${document.id}-statut`}
              libelle="Statut"
              optionDefautIntitule={libelléStatutVide}
              options={optionsStatut}
              bind:valeurSelectionnee={document.statut}
            />
            <ChampTexte
              id={`document-${document.id}-reference`}
              nom={`document-${document.id}-reference`}
              libelle="Référence"
              aideSaisie="Ex.&nbsp;: POL-CHIF-01"
              bind:valeur={document.référence}
            />
            <ChampTexte
              id={`document-${document.id}-lien`}
              nom={`document-${document.id}-lien`}
              libelle="Lien ou emplacement"
              aideSaisie="Ex.&nbsp;: intranet > Sécurité"
              bind:valeur={document.lien}
            />
          </div>
        </div>
      </Accordeon>
    {/each}
  </div>

  <AjoutEnLigne
    id="nouveau-document"
    libelléBouton="Ajouter un document"
    libelléChamp="Intitulé du document"
    aideSaisie="Ex.&nbsp;: plan de continuité d’activité"
    surAjout={ajouteDocument}
  />
</CarteFormulaire>

<CarteFormulaire titre="Exigences liées à votre secteur d’activité">
  <ModaleObligationsNotification secteurs={organisation.secteurs} />
  <ChampTexteLong
    id="exigences-sectorielles"
    libelle="Exigences à respecter"
    sousTitre="Référentiels sectoriels, autorités de tutelle, obligations de déclaration, contraintes opérationnelles (continuité de service, sûreté, données sensibles…)"
    lignes={4}
    bind:valeur={exigences.exigencesSectorielles}
  />
</CarteFormulaire>

<style lang="scss">
  @use '../../../../assets/styles/responsive.scss' as *;

  .introduction,
  .introduction-carte {
    margin: 0;
  }

  .introduction {
    font-weight: bold;
  }

  .accordeons {
    display: flex;
    flex-direction: column;
  }

  .contenu-accordeon {
    display: grid;
    grid-template-areas: 'suppression' 'champs';
    grid-template-columns: minmax(0, 1fr);
    gap: 1rem;

    @include a-partir-de(sm) {
      grid-template-areas: 'champs suppression';
      grid-template-columns: minmax(0, 1fr) auto;
    }

    .trois-colonnes {
      grid-area: champs;
    }
  }

  .suppression {
    grid-area: suppression;
    display: flex;
    justify-content: flex-end;
  }

  .trois-colonnes {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;

    @include a-partir-de(md) {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }
</style>
