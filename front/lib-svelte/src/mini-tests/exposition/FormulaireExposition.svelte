<script lang="ts">
  import DsfrRadiosGroup from '@lab-anssi/ui-kit/dsfr/DsfrRadiosGroup.svelte';

  import { enPropriétéWebC } from '@plateforme/webComponent';
  import { publieRéponseQuestionnaireExposition } from '@passerelles/mini-tests/publicationReponses';
  import Bouton from '@ui/Bouton.svelte';
  import GroupeDeCasesACocher from '@ui/GroupeDeCasesACocher.svelte';

  import {
    FACTEURS_AGGRAVANTS,
    secteurDisponiblePour,
    SECTEURS,
    TYPES_ORGANISATION,
    type FacteurAggravant,
    type ReponsesExposition,
    type Secteur,
    type TypeOrganisation,
  } from './expositionCyberattaques';

  interface Props {
    onévaluer: (reponses: ReponsesExposition) => void;
    urlBase?: string;
  }

  let { onévaluer, urlBase = '' }: Props = $props();

  let typeOrganisation: TypeOrganisation | undefined = $state();
  let secteur: Secteur | undefined = $state();
  let facteurs: FacteurAggravant[] = $state([]);

  const radiosType = TYPES_ORGANISATION.map(({ value, label }) => ({
    id: `type-${value}`,
    name: 'type-organisation',
    label,
    value,
  }));
  const optionsSecteur = SECTEURS.map(({ value, label }) => ({ value, label }));

  const secteurDisponible = $derived(secteurDisponiblePour(typeOrganisation));
  const indiceSecteur = $derived(
    secteurDisponible
      ? "Facultatif, mais affine l'évaluation"
      : 'Disponible uniquement pour les TPE / PME / ETI et les grands groupes'
  );

  $effect(() => {
    if (!secteurDisponible) secteur = undefined;
  });

  const choisisType = (valeur: string) => {
    typeOrganisation = valeur as TypeOrganisation;
  };

  const choisisSecteur = (evenement: CustomEvent<string>) => {
    secteur = (evenement.detail || undefined) as Secteur | undefined;
  };

  const choisisFacteurs = (evenements: string[]) => {
    facteurs = evenements as FacteurAggravant[];
  };

  const valide = async () => {
    if (!typeOrganisation) return;
    onévaluer({ type: typeOrganisation, secteur, facteurs });
    await publieRéponseQuestionnaireExposition({ facteursAggravant: facteurs, typeOrganisation, secteur }, { urlBase });
  };
</script>

<dsfr-container>
  <div class="formulaire-exposition">
    <div class="section section--profil">
      <div class="entete">
        <lab-anssi-icone nom="building-line" taille="lg"></lab-anssi-icone>
        <h2 class="texte-chapo-xl">Profil de votre organisation</h2>
      </div>

      <DsfrRadiosGroup
        id="type-organisation"
        name="type-organisation"
        legend="Type d'organisation"
        rich
        radios={radiosType}
        onvaluechanged={choisisType}
      />

      <dsfr-select
        id="secteur-activite"
        label="Secteur d'activité"
        hint={indiceSecteur}
        placeholder="Sélectionner une option"
        disabled={!secteurDisponible}
        value={secteur ?? ''}
        options={enPropriétéWebC(optionsSecteur)}
        onvaluechanged={choisisSecteur}
      ></dsfr-select>
    </div>

    <div class="section section--facteurs">
      <div class="entete">
        <lab-anssi-icone nom="crosshair-2-line" taille="lg"></lab-anssi-icone>
        <h2 class="texte-chapo-xl">Facteurs aggravants d’exposition</h2>
      </div>

      <GroupeDeCasesACocher
        id="facteurs-aggravants"
        légende="Sélectionnez un ou plusieurs facteurs aggravants"
        casesÀCocher={FACTEURS_AGGRAVANTS}
        surChangement={choisisFacteurs}
      ></GroupeDeCasesACocher>
    </div>

    <Bouton libelle="Évaluer mon exposition" surClic={valide} taille="lg" desactive={!typeOrganisation} />

    <p class="texte-mention-xs">
      Strictement indicatif. Ce simulateur mesure des facteurs d'exposition à l'appui de cas de cyber&shy;attaques
      signalés en 2025 à l'ANSSI (Panorama de la cyber&shy;menace) et à Cybermalveillance.gouv.fr (rapport d'activité et
      demandes d'assistance adressées). Il ne préjuge en rien de la probabilité de survenue d'une cyber&shy;attaque pour
      une organisation particulière, celle-ci dépendant de plusieurs facteurs, dont son niveau de maturité cyber.
    </p>
  </div>
</dsfr-container>

<style lang="scss">
  @use '../../../../assets/styles/responsive' as *;
  @use '../../../../assets/styles/grille' as *;

  dsfr-container {
    display: block;
    padding-bottom: 4rem;
    padding-top: 3.5rem;
  }

  .formulaire-exposition {
    display: flex;
    flex-direction: column;
    gap: 2rem;
    margin: 0 auto;
    align-items: center;

    @include a-partir-de(md) {
      max-width: taille-pour-colonnes(10);
    }

    @include a-partir-de(xl) {
      max-width: taille-pour-colonnes(6);
    }
  }

  .section {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    padding: 2.5rem;
    width: 100%;
    box-sizing: border-box;

    &--profil {
      background-color: var(--background-alt-pink-macaron);
    }

    &--facteurs {
      background-color: var(--background-alt-blue-france);
    }

    :global(.fr-fieldset),
    :global(.fr-fieldset__element:nth-last-child(1 of .fr-fieldset__element)) {
      margin-bottom: 0;
    }
  }

  .entete {
    align-items: center;
    display: flex;
    gap: 1rem;

    lab-anssi-icone {
      color: var(--artwork-major-blue-france);
    }

    h2 {
      margin-bottom: 0;
    }
  }

  .texte-mention-xs {
    margin-bottom: 0;
  }
</style>
