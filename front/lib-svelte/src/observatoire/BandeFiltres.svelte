<script lang="ts">
  import DsfrBadge from '@lab-anssi/ui-kit/dsfr/DsfrBadge.svelte';

  import type { FiltresObservatoire, TypeOrganisation } from '@passerelles/observatoire';
  import Bouton from '@ui/Bouton.svelte';
  import ControleSegmente from '@ui/ControleSegmente.svelte';
  import SelecteurSimple from '@ui/formulaire/SelecteurSimple.svelte';
  import Icone from '@ui/Icone.svelte';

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

  const segmentsÉchelle: { valeur: ÉchelleGéographique; libelle: string }[] = [
    { libelle: 'National', valeur: 'national' },
    { libelle: 'Régional', valeur: 'regional' },
    { libelle: 'Départ.', valeur: 'departemental' },
  ];

  const optionsRégions = $derived(référentiels.régions.map(({ codeIso, nom }) => ({ libelle: nom, valeur: codeIso })));
  const optionsDépartements = $derived(
    référentiels.départements
      .filter(({ codeRegion }) => !filtres.region || codeRegion === filtres.region)
      .map((département) => ({ libelle: libelléDépartement(département), valeur: département.code }))
  );
  const optionsSecteurs = $derived(référentiels.secteurs.map(({ code, libelle }) => ({ libelle, valeur: code })));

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
    <DsfrBadge type="status" status="info" size="sm" hasNoIcon label={String(nombre)} />
  {/if}
{/snippet}

<section class="bande-filtres" aria-labelledby="titre-filtres">
  <div class="titre">
    <Icone nom="filter-line" taille="md" />
    <h2 id="titre-filtres">Filtres</h2>
    {@render compteur(nombreDeFiltres(filtres))}
  </div>

  <div class="rangee rangee-haute">
    <div class="groupe" role="group" aria-labelledby="titre-territoire">
      <div class="entete" id="titre-territoire">Territoire {@render compteur(nombreDeFiltresTerritoire(filtres))}</div>
      <div class="controles">
        <ControleSegmente
          taille="sm"
          libelle="Échelle géographique"
          elements={segmentsÉchelle}
          bind:valeur={() => échelle, changeÉchelle}
        />
        {#if échelle !== 'national'}
          <div class="liste">
            <SelecteurSimple
              id="filtre-region"
              libelle="Région"
              optionDefautIntitule="Toutes les régions"
              options={optionsRégions}
              optionDefautSelectionnable
              bind:valeurSelectionnee={() => filtres.region ?? '', changeRégion}
            />
          </div>
        {/if}
        {#if échelle === 'departemental'}
          <div class="liste">
            <SelecteurSimple
              id="filtre-departement"
              libelle="Département"
              optionDefautIntitule="Tous les départements"
              options={optionsDépartements}
              optionDefautSelectionnable
              bind:valeurSelectionnee={() => filtres.departement ?? '', changeDépartement}
            />
          </div>
        {/if}
      </div>
    </div>

    <div class="separateur" aria-hidden="true"></div>

    <div class="groupe" role="group" aria-labelledby="titre-activite">
      <div class="entete" id="titre-activite">Activité {@render compteur(nombreDeFiltresActivité(filtres))}</div>
      <div class="controles">
        <div class="liste liste-large">
          <SelecteurSimple
            id="filtre-secteur-activite"
            libelle="Secteur d’activité"
            optionDefautIntitule="Tous les secteurs"
            options={optionsSecteurs}
            optionDefautSelectionnable
            bind:valeurSelectionnee={() => filtres.secteurActivite ?? '', changeSecteur}
          />
        </div>
      </div>
    </div>
  </div>

  <div class="rangee rangee-basse">
    <div class="groupe" role="group" aria-labelledby="titre-types-organisation">
      <div class="entete" id="titre-types-organisation">
        Type d’organisation {@render compteur(filtres.typesOrganisation.length)}
      </div>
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

    <Bouton
      libelle="Réinitialiser les filtres"
      type="tertiaire"
      taille="sm"
      icone="refresh-line"
      desactive={nombreDeFiltres(filtres) === 0}
      surClic={réinitialise}
    />
  </div>
</section>

<style lang="scss">
  @use '../../../assets/styles/responsive' as *;

  p {
    margin: 0;
  }

  .bande-filtres {
    padding: 1.5rem 0;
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
