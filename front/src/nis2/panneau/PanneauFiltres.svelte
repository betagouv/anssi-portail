<script lang="ts">
  import type { Option } from '@ui/formulaire/SelecteurSimple';
  import SelecteurSimple from '@ui/formulaire/SelecteurSimple.svelte';

  import type {
    Correspondance,
    CyFun23Fonction,
    CyFun23NiveauAssurance,
    Referentiel,
    ReferentielSelectionne,
  } from '../exigence.type';
  import { exigencesFiltrees } from '../stores/exigencesFiltrees.store';
  import { rechercheParCorrespondance } from '../stores/rechercheParCorrespondance';
  import { rechercheParEntiteNis2 } from '../stores/rechercheParEntiteNis2';
  import { rechercheParFonctionCyFun23 } from '../stores/rechercheParFonctionCyFun23';
  import { rechercheParNiveauAssuranceCyFun23 } from '../stores/rechercheParNiveauAssuranceCyFun23';
  import { rechercheParNormeISO } from '../stores/rechercheParNormeISO';
  import { rechercheParObjectifNis2 } from '../stores/rechercheParObjectifNis2';
  import { rechercheParThematiqueNis2 } from '../stores/rechercheParThematiqueNis2';

  type Props = {
    estBureau: boolean;
    source: Referentiel;
    cible: ReferentielSelectionne | '';
  };

  const { source, cible, estBureau }: Props = $props();

  const optionsCorrespondances = [
    { valeur: 'faible', libelle: 'Faible / Nulle' },
    { valeur: 'moyen', libelle: 'Moyenne' },
    { valeur: 'élevé', libelle: 'Élevée' },
  ] satisfies Option<Correspondance['niveau']>[];

  const optionsFonctionsCyFun23 = [
    { valeur: 'Identifier', libelle: 'Identifier' },
    { valeur: 'Protéger', libelle: 'Protéger' },
    { valeur: 'Détecter', libelle: 'Détecter' },
    { valeur: 'Répondre', libelle: 'Répondre' },
    { valeur: 'Rétablir', libelle: 'Rétablir' },
  ] satisfies Option<CyFun23Fonction>[];

  const optionsNiveauxAssuranceCyFun23 = [
    { valeur: 'Basique', libelle: 'Basique' },
    { valeur: 'Important', libelle: 'Important' },
    { valeur: 'Essentiel', libelle: 'Essentiel' },
  ] satisfies Option<CyFun23NiveauAssurance>[];
</script>

<div class={['panneau-filtres', { bureau: estBureau }]}>
  {#if source === 'NIS2'}
    <SelecteurSimple
      id="filtre-entite-nis2"
      libelle="Type d'entité"
      optionDefautSelectionnable
      options={[
        { valeur: 'EntiteEssentielle', libelle: 'Entité essentielle' },
        { valeur: 'EntiteImportante', libelle: 'Entité importante' },
      ] as const}
      bind:valeurSelectionnee={
        () => $rechercheParEntiteNis2 ?? '', (valeur) => ($rechercheParEntiteNis2 = valeur || undefined)
      }
    />
    <SelecteurSimple
      id="filtre-objectif-nis2"
      libelle="Objectif de sécurité"
      optionDefautSelectionnable
      options={$exigencesFiltrees.objectifs}
      bind:valeurSelectionnee={
        () => $rechercheParObjectifNis2 ?? '', (valeur) => ($rechercheParObjectifNis2 = valeur || undefined)
      }
    />
    <SelecteurSimple
      id="filtre-thematique-nis2"
      libelle="Thématique"
      optionDefautSelectionnable
      options={$exigencesFiltrees.thematiques}
      bind:valeurSelectionnee={
        () => $rechercheParThematiqueNis2 ?? '', (valeur) => ($rechercheParThematiqueNis2 = valeur || undefined)
      }
    />
  {:else if source === 'ISO'}
    <SelecteurSimple
      id="filtre-norme-iso"
      libelle="Norme ISO"
      optionDefautSelectionnable
      options={$exigencesFiltrees.normesISO}
      bind:valeurSelectionnee={
        () => $rechercheParNormeISO ?? '', (valeur) => ($rechercheParNormeISO = valeur || undefined)
      }
    />
  {:else if source === 'CyFun23'}
    <SelecteurSimple
      id="filtre-fonction-cyfun23"
      libelle="Fonction"
      optionDefautSelectionnable
      options={optionsFonctionsCyFun23}
      bind:valeurSelectionnee={
        () => $rechercheParFonctionCyFun23 ?? '', (valeur) => ($rechercheParFonctionCyFun23 = valeur || undefined)
      }
    />
    <SelecteurSimple
      id="filtre-niveau-assurance-cyfun23"
      libelle="Niveau d'assurance"
      optionDefautSelectionnable
      options={optionsNiveauxAssuranceCyFun23}
      bind:valeurSelectionnee={
        () => $rechercheParNiveauAssuranceCyFun23 ?? '',
        (valeur) => ($rechercheParNiveauAssuranceCyFun23 = valeur || undefined)
      }
    />
  {/if}
  {#if cible}
    <SelecteurSimple
      id="filtre-correspondance"
      libelle="Correspondance"
      optionDefautSelectionnable
      options={optionsCorrespondances}
      bind:valeurSelectionnee={
        () => $rechercheParCorrespondance ?? '', (valeur) => ($rechercheParCorrespondance = valeur || undefined)
      }
    />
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
