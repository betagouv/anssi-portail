<script lang="ts">
  import type {
    Correspondance,
    CyFun23Fonction,
    CyFun23NiveauAssurance,
    Referentiel,
    ReferentielSelectionne,
  } from '$msc/nis2/exigence.type';
  import { exigencesFiltrees } from '$msc/nis2/stores/exigencesFiltrees.store';
  import { rechercheParCorrespondance } from '$msc/nis2/stores/rechercheParCorrespondance';
  import { rechercheParEntiteNis2 } from '$msc/nis2/stores/rechercheParEntiteNis2';
  import { rechercheParFonctionCyFun23 } from '$msc/nis2/stores/rechercheParFonctionCyFun23';
  import { rechercheParNiveauAssuranceCyFun23 } from '$msc/nis2/stores/rechercheParNiveauAssuranceCyFun23';
  import { rechercheParNormeISO } from '$msc/nis2/stores/rechercheParNormeISO';
  import { rechercheParObjectifNis2 } from '$msc/nis2/stores/rechercheParObjectifNis2';
  import { rechercheParThematiqueNis2 } from '$msc/nis2/stores/rechercheParThematiqueNis2';

  import { enPropriétéWebC } from '@plateforme/webComponent';

  type Props = {
    estBureau: boolean;
    source: Referentiel;
    cible: ReferentielSelectionne | '';
  };

  const { source, cible, estBureau }: Props = $props();

  const optionsCorrespondances = [
    { value: 'faible', label: 'Faible / Nulle' },
    { value: 'moyen', label: 'Moyenne' },
    { value: 'élevé', label: 'Élevée' },
  ] satisfies { value: Correspondance['niveau']; label: string }[];

  const optionsFonctionsCyFun23 = [
    { value: 'Identifier', label: 'Identifier' },
    { value: 'Protéger', label: 'Protéger' },
    { value: 'Détecter', label: 'Détecter' },
    { value: 'Répondre', label: 'Répondre' },
    { value: 'Rétablir', label: 'Rétablir' },
  ] satisfies { value: CyFun23Fonction; label: string }[];

  const optionsNiveauxAssuranceCyFun23 = [
    { value: 'Basique', label: 'Basique' },
    { value: 'Important', label: 'Important' },
    { value: 'Essentiel', label: 'Essentiel' },
  ] satisfies { value: CyFun23NiveauAssurance; label: string }[];
</script>

<div class="panneau-filtres" class:bureau={estBureau}>
  {#if source === 'NIS2'}
    <dsfr-select
      id="filtre-entite-nis2"
      label="Type d'entité"
      placeholder="Sélectionner une option"
      options={enPropriétéWebC([
        { value: 'EntiteEssentielle', label: 'Entité essentielle' },
        { value: 'EntiteImportante', label: 'Entité importante' },
      ])}
      value={$rechercheParEntiteNis2 ?? ''}
      onvaluechanged={(e: CustomEvent) => ($rechercheParEntiteNis2 = e.detail)}
    ></dsfr-select>
    <dsfr-select
      id="filtre-objectif-nis2"
      label="Objectif de sécurité"
      placeholder="Sélectionner une option"
      options={enPropriétéWebC($exigencesFiltrees.objectifs)}
      value={$rechercheParObjectifNis2 ?? ''}
      onvaluechanged={(e: CustomEvent) => ($rechercheParObjectifNis2 = e.detail)}
    ></dsfr-select>
    <dsfr-select
      id="filtre-thematique-nis2"
      label="Thématique"
      placeholder="Sélectionner une option"
      options={enPropriétéWebC($exigencesFiltrees.thematiques)}
      value={$rechercheParThematiqueNis2 ?? ''}
      onvaluechanged={(e: CustomEvent) => ($rechercheParThematiqueNis2 = e.detail)}
    ></dsfr-select>
  {:else if source === 'ISO'}
    <dsfr-select
      id="filtre-norme-iso"
      label="Norme ISO"
      placeholder="Sélectionner une option"
      options={enPropriétéWebC($exigencesFiltrees.normesISO)}
      value={$rechercheParNormeISO ?? ''}
      onvaluechanged={(e: CustomEvent) => ($rechercheParNormeISO = e.detail)}
    ></dsfr-select>
  {:else if source === 'CyFun23'}
    <dsfr-select
      id="filtre-fonction-cyfun23"
      label="Fonction"
      placeholder="Sélectionner une option"
      options={enPropriétéWebC(optionsFonctionsCyFun23)}
      value={$rechercheParFonctionCyFun23 ?? ''}
      onvaluechanged={(e: CustomEvent) => ($rechercheParFonctionCyFun23 = e.detail)}
    ></dsfr-select>
    <dsfr-select
      id="filtre-niveau-assurance-cyfun23"
      label="Niveau d'assurance"
      placeholder="Sélectionner une option"
      options={enPropriétéWebC(optionsNiveauxAssuranceCyFun23)}
      value={$rechercheParNiveauAssuranceCyFun23 ?? ''}
      onvaluechanged={(e: CustomEvent) => ($rechercheParNiveauAssuranceCyFun23 = e.detail)}
    ></dsfr-select>
  {/if}
  {#if cible}
    <dsfr-select
      id="filtre-correspondance"
      label="Correspondance"
      placeholder="Sélectionner une option"
      options={enPropriétéWebC(optionsCorrespondances)}
      value={$rechercheParCorrespondance ?? ''}
      onvaluechanged={(e: CustomEvent) => ($rechercheParCorrespondance = e.detail)}
    ></dsfr-select>
  {/if}
</div>

<style lang="scss">
  .panneau-filtres {
    display: flex;
    flex-direction: column;
    gap: 16px;

    &.bureau {
      margin-top: 16px;
      display: grid;
      gap: 24px;
      grid-template-rows: repeat(1, fit-content(100%));
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
  }
</style>
