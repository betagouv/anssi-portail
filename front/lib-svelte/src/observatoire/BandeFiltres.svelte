<script lang="ts">
  import { enPropriétéWebC } from '@plateforme/webComponent';
  import { clic } from '@directives/actions.svelte';
  import type { FiltresObservatoire, TypeOrganisation } from '@passerelles/observatoire';

  import {
    aucunFiltre,
    libelléDépartement,
    nombreDeFiltres,
    nombreDeFiltresActivité,
    nombreDeFiltresTerritoire,
    résuméDesTypes,
    typesOrganisation,
    type ÉchelleGéographique,
    type Référentiels,
  } from './filtres';

  interface Props {
    filtres: FiltresObservatoire;
    référentiels: Référentiels;
    surChangement: (filtres: FiltresObservatoire) => void;
  }

  let { filtres, référentiels, surChangement }: Props = $props();

  let échelle: ÉchelleGéographique = $state('national');

  const segmentsÉchelle = [
    { id: 'echelle-nationale', name: 'echelle-geographique', label: 'National', value: 'national' },
    { id: 'echelle-regionale', name: 'echelle-geographique', label: 'Régional', value: 'regional' },
    { id: 'echelle-departementale', name: 'echelle-geographique', label: 'Départ.', value: 'departemental' },
  ];

  const optionsRégions = $derived(référentiels.régions.map(({ codeIso, nom }) => ({ label: nom, value: codeIso })));
  const optionsDépartements = $derived(
    référentiels.départements
      .filter(({ codeRegion }) => !filtres.region || codeRegion === filtres.region)
      .map((département) => ({ label: libelléDépartement(département), value: département.code }))
  );
  const optionsSecteurs = $derived(référentiels.secteurs.map(({ code, libelle }) => ({ label: libelle, value: code })));

  const valeurOuIndéfini = (valeur: string) => valeur || undefined;

  const changeÉchelle = (nouvelleÉchelle: ÉchelleGéographique) => {
    échelle = nouvelleÉchelle;
    if (échelle === 'national') surChangement({ ...filtres, region: undefined, departement: undefined });
    if (échelle === 'regional') surChangement({ ...filtres, departement: undefined });
  };

  const changeRégion = (region: string) =>
    surChangement({ ...filtres, region: valeurOuIndéfini(region), departement: undefined });

  const changeDépartement = (code: string) => {
    const département = référentiels.départements.find((d) => d.code === code);
    surChangement({ ...filtres, region: département?.codeRegion ?? filtres.region, departement: département?.code });
  };

  const changeSecteur = (secteur: string) => surChangement({ ...filtres, secteurActivite: valeurOuIndéfini(secteur) });

  const basculeType = (type: TypeOrganisation, sélectionné: boolean) =>
    surChangement({
      ...filtres,
      typesOrganisation: sélectionné
        ? [...filtres.typesOrganisation, type]
        : filtres.typesOrganisation.filter((t) => t !== type),
    });

  const réinitialise = () => {
    échelle = 'national';
    surChangement(aucunFiltre());
  };
</script>

{#snippet compteur(nombre: number)}
  {#if nombre > 0}
    <dsfr-badge type="status" status="info" size="sm" has-no-icon label={String(nombre)}></dsfr-badge>
  {/if}
{/snippet}

<section class="bande-filtres" aria-labelledby="titre-filtres">
  <dsfr-container>
    <div class="titre">
      <lab-anssi-icone nom="filter-line" taille="md"></lab-anssi-icone>
      <h2 id="titre-filtres">Filtres</h2>
      {@render compteur(nombreDeFiltres(filtres))}
    </div>

    <div class="rangee rangee-haute">
      <div class="groupe" role="group" aria-labelledby="titre-territoire">
        <p class="entete" id="titre-territoire">Territoire {@render compteur(nombreDeFiltresTerritoire(filtres))}</p>
        <div class="controles">
          <dsfr-segmented
            size="sm"
            legend="Échelle géographique"
            elements={enPropriétéWebC(segmentsÉchelle)}
            value={échelle}
            onvaluechanged={(e: CustomEvent<ÉchelleGéographique>) => changeÉchelle(e.detail)}
          ></dsfr-segmented>
          {#if échelle !== 'national'}
            <dsfr-select
              class="liste"
              id="filtre-region"
              label="Région"
              placeholder="Toutes les régions"
              options={enPropriétéWebC(optionsRégions)}
              value={filtres.region ?? ''}
              onvaluechanged={(e: CustomEvent<string>) => changeRégion(e.detail)}
            ></dsfr-select>
          {/if}
          {#if échelle === 'departemental'}
            <dsfr-select
              class="liste"
              id="filtre-departement"
              label="Département"
              placeholder="Tous les départements"
              options={enPropriétéWebC(optionsDépartements)}
              value={filtres.departement ?? ''}
              onvaluechanged={(e: CustomEvent<string>) => changeDépartement(e.detail)}
            ></dsfr-select>
          {/if}
        </div>
      </div>

      <div class="separateur" aria-hidden="true"></div>

      <div class="groupe" role="group" aria-labelledby="titre-activite">
        <p class="entete" id="titre-activite">Activité {@render compteur(nombreDeFiltresActivité(filtres))}</p>
        <div class="controles">
          <dsfr-select
            class="liste liste-large"
            id="filtre-secteur-activite"
            label="Secteur d’activité"
            placeholder="Tous les secteurs"
            options={enPropriétéWebC(optionsSecteurs)}
            value={filtres.secteurActivite ?? ''}
            onvaluechanged={(e: CustomEvent<string>) => changeSecteur(e.detail)}
          ></dsfr-select>
        </div>
      </div>
    </div>

    <div class="rangee rangee-basse">
      <div class="groupe" role="group" aria-labelledby="titre-types-organisation">
        <p class="entete" id="titre-types-organisation">
          Type d’organisation {@render compteur(filtres.typesOrganisation.length)}
        </p>
        <p class="indication">{résuméDesTypes(filtres.typesOrganisation)}</p>
        <div class="tags">
          {#each typesOrganisation as { valeur, libellé } (valeur)}
            <dsfr-tag
              label={libellé}
              type="pressable"
              size="sm"
              pressed={filtres.typesOrganisation.includes(valeur)}
              onselected={() => basculeType(valeur, true)}
              onunselected={() => basculeType(valeur, false)}
            ></dsfr-tag>
          {/each}
        </div>
      </div>

      <dsfr-button
        label="Réinitialiser les filtres"
        kind="tertiary"
        size="sm"
        has-icon
        icon="refresh-line"
        icon-place="left"
        disabled={nombreDeFiltres(filtres) === 0}
        use:clic={réinitialise}
      ></dsfr-button>
    </div>
  </dsfr-container>
</section>

<style lang="scss">
  @use '../../../assets/styles/responsive' as *;

  p {
    margin: 0;
  }

  .bande-filtres {
    padding: 1.5rem 0;
    background: var(--background-default-grey);
    border-top: 1px solid var(--border-default-grey);
    border-bottom: 1px solid var(--border-default-grey);
  }

  .titre {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: var(--text-title-grey);

    h2 {
      font-size: 1.25rem;
      line-height: 1.75rem;
      font-weight: bold;
      margin: 0;
    }
  }

  .rangee {
    display: flex;
    flex-wrap: wrap;
    gap: 1.5rem;
    margin-top: 1.5rem;
  }

  .rangee-haute {
    margin-top: 1rem;
  }

  .rangee-basse {
    justify-content: space-between;
    align-items: flex-end;
  }

  .groupe {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    min-width: 0;
  }

  .entete {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: var(--text-default-grey);
  }

  .indication {
    color: var(--text-mention-grey);
    font-size: 0.75rem;
    line-height: 1.25rem;
  }

  .controles {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: 1.5rem;
  }

  .liste {
    width: 100%;

    @include a-partir-de(sm) {
      width: 13.125rem;
    }
  }

  .liste-large {
    @include a-partir-de(sm) {
      width: 15.625rem;
    }
  }

  .separateur {
    display: none;
    width: 1px;
    align-self: stretch;
    background: var(--border-default-grey);

    @include a-partir-de(lg) {
      display: block;
    }
  }

  .tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    padding-top: 0.5rem;
  }
</style>
