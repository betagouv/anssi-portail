<script lang="ts">
  import Accordeon from '@ui/Accordeon.svelte';
  import Bouton from '@ui/Bouton.svelte';
  import ChampTexte from '@ui/ChampTexte.svelte';
  import SelecteurSimple from '@ui/formulaire/SelecteurSimple.svelte';
  import { détecteMédia, requêteMédiaÀPartirDeSm } from '@utils/rendu.svelte';

  import ChampTexteLong from '../../ui/ChampTexteLong.svelte';
  import CarteFormulaire from '../composants/CarteFormulaire.svelte';
  import ListeCasesACocher from '../composants/ListeCasesACocher.svelte';
  import type { EtatPssi } from '../etat/etatPssi.svelte';
  import type { NatureRôle } from '../etat/etatPssi.types';

  type Props = {
    état: EtatPssi;
  };

  const { état }: Props = $props();
  const àPartirDeSm = détecteMédia(requêteMédiaÀPartirDeSm);

  const { gouvernance } = $derived(état.données);

  const naturesRôle: { libelle: string; valeur: NatureRôle }[] = [
    { libelle: 'Interne', valeur: 'interne' },
    { libelle: 'Externe (prestataire, fournisseur)', valeur: 'externe' },
  ];

  let idRôleOuvert: string | undefined = $state();

  const ajouteRôle = () => {
    const index = état.ajouteRôle();
    idRôleOuvert = gouvernance.rôles[index].id;
  };
</script>

<p class="introduction">
  Précisez qui décide, pilote et met en œuvre la sécurité numérique, en interne et chez vos prestataires. Une personne
  peut cumuler plusieurs rôles.
</p>

<CarteFormulaire titre="Rôles et responsabilités">
  <div class="accordeons">
    <Accordeon id="role-dirigeant" libelle="Dirigeant exécutif" estOuvert>
      <div class="contenu-accordeon">
        <div class="suppression">
          <Bouton
            type="secondaire"
            libelle="Supprimer"
            titre="Dirigeant exécutif obligatoire&nbsp;: suppression indisponible"
            icone="delete-bin-line"
            iconeSeule={àPartirDeSm.correspond}
            desactive
          />
        </div>
        <div class="champs">
          <div class="deux-colonnes">
            <ChampTexte
              id="dirigeant-fonction"
              nom="dirigeant-fonction"
              libelle="Fonction"
              bind:valeur={gouvernance.dirigeant.fonction}
            />
            <ChampTexte
              id="dirigeant-nom"
              nom="dirigeant-nom"
              libelle="Nom complet"
              bind:valeur={gouvernance.dirigeant.nom}
            />
          </div>
          <ChampTexteLong
            id="dirigeant-responsabilites"
            libelle="Responsabilités"
            bind:valeur={gouvernance.dirigeant.responsabilités}
          />
          <ListeCasesACocher
            taille="sm"
            id="engagements-dirigeant"
            légende="Sélectionnez les engagements du dirigeant"
            aide="Ajoutez un engagement si nécessaire."
            libelléAjout="Ajouter un engagement"
            libelléNouveau="Nouvel engagement"
            bind:éléments={gouvernance.dirigeant.engagements}
          />
        </div>
      </div>
    </Accordeon>

    {#each gouvernance.rôles as rôle, index (rôle.id)}
      <Accordeon id={`role-${rôle.id}`} libelle={rôle.intitulé || 'Nouveau rôle'} estOuvert={rôle.id === idRôleOuvert}>
        <div class="contenu-accordeon">
          <div class="suppression">
            <Bouton
              type="secondaire"
              taille="md"
              libelle="Supprimer"
              titre={`Supprimer le rôle\u00a0: ${rôle.intitulé || 'Nouveau rôle'}`}
              icone="delete-bin-line"
              iconeSeule={àPartirDeSm.correspond}
              surClic={() => état.retireRôle(index)}
            />
          </div>
          <div class="champs">
            <div class="deux-colonnes">
              <ChampTexte
                id={`role-${rôle.id}-intitule`}
                nom={`role-${rôle.id}-intitule`}
                libelle="Fonction"
                bind:valeur={rôle.intitulé}
              />
              <ChampTexte
                id={`role-${rôle.id}-titulaire`}
                nom={`role-${rôle.id}-titulaire`}
                libelle="Nom complet ou fonction"
                bind:valeur={rôle.titulaire}
              />
            </div>
            <ChampTexteLong
              id={`role-${rôle.id}-responsabilites`}
              libelle="Responsabilités"
              bind:valeur={rôle.responsabilités}
            />
            <div class="deux-colonnes">
              <SelecteurSimple
                id={`role-${rôle.id}-nature`}
                libelle="Interne / externe"
                options={naturesRôle}
                bind:valeurSelectionnee={rôle.nature}
              />
            </div>
          </div>
        </div>
      </Accordeon>
    {/each}
  </div>

  <div class="alignement-debut">
    <Bouton type="secondaire" libelle="Ajouter un rôle" icone="add-line" taille="md" surClic={ajouteRôle} />
  </div>
</CarteFormulaire>

<CarteFormulaire titre="Pilotage de la sécurité">
  <ChampTexteLong
    id="organisation-pilotage"
    libelle="Organisation du pilotage"
    sousTitre="Précisez qui fait le point sur la sécurité, dans quel cadre et à quelle fréquence."
    aideSaisie="Ex.&nbsp;: point mensuel entre le référent SSI et le prestataire informatique"
    bind:valeur={gouvernance.pilotage}
  />
</CarteFormulaire>

<style lang="scss">
  @use '../../../../assets/styles/responsive.scss' as *;

  .introduction {
    font-weight: bold;
    margin: 0;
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

    .champs {
      grid-area: champs;
      display: flex;
      flex-direction: column;
      gap: 1rem;

      > :global(.fr-input-group:not(:last-child)) {
        margin-bottom: 0;
      }
    }
  }

  .suppression {
    grid-area: suppression;
    display: flex;
    justify-content: flex-end;
  }

  .deux-colonnes {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 1rem;

    @include a-partir-de(md) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
</style>
