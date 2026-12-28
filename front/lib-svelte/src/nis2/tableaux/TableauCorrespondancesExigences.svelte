<script lang="ts">
  import Tableau from '@ui/Tableau.svelte';

  import {
    type Exigence,
    type ExigenceAE,
    type ExigenceComparee,
    type ExigenceCyFun23,
    type ExigenceISO,
    type ExigenceNis2,
  } from '../exigence.type';
  import { exigencesFiltrees } from '../stores/exigencesFiltrees.store';
  import AucunResultat from './AucunResultat.svelte';
  import CelluleExigenceAE from './CelluleExigenceAE.svelte';
  import CelluleExigenceCyFun23 from './CelluleExigenceCyFun23.svelte';
  import CelluleExigenceISO from './CelluleExigenceISO.svelte';
  import CelluleExigenceNis2 from './CelluleExigenceNis2.svelte';
  import CelluleNiveauCorrespondance from './CelluleNiveauCorrespondance.svelte';
  import CelluleSimpleExigencesCibles from './CelluleSimpleExigencesCibles.svelte';
  import type { Comparaison, ConfigurationTableauComparaison } from './configuration.type';

  type Props = {
    comparaison: Comparaison;
    exigences: Exigence[];
    chargement: boolean;
  };

  const { exigences, comparaison, chargement }: Props = $props();

  const titreColonneNIS2 = 'Exigence applicable à NIS 2';
  const configurationTableau: ConfigurationTableauComparaison = {
    COMPARAISON_NIS2_ISO: {
      titreColonneSource: titreColonneNIS2,
      titreColonneCible: 'Référence ISO 2700x',
      colonneSource: colonneSourceNIS2,
      colonneCible: colonneCibleSimple,
    },
    COMPARAISON_NIS2_AE: {
      titreColonneSource: titreColonneNIS2,
      titreColonneCible: 'Annexe au Règlement d’exécution 2024/2690',
      colonneSource: colonneSourceNIS2,
      colonneCible: colonneCibleSimple,
    },
    COMPARAISON_ISO_NIS2: {
      titreColonneSource: 'Référence ISO 2700x',
      titreColonneCible: titreColonneNIS2,
      colonneSource: colonneSourceISO,
      colonneCible: colonneCibleSimple,
    },
    COMPARAISON_AE_NIS2: {
      titreColonneSource: 'Annexe au Règlement d’exécution 2024/2690',
      titreColonneCible: titreColonneNIS2,
      colonneSource: colonneSourceAE,
      colonneCible: colonneCibleSimple,
    },
    COMPARAISON_NIS2_CyFun23: {
      titreColonneSource: titreColonneNIS2,
      titreColonneCible: 'CyberFundamentals Framework 2023 (Belgique)',
      colonneSource: colonneSourceNIS2,
      colonneCible: colonneCibleSimple,
    },
    COMPARAISON_CyFun23_NIS2: {
      titreColonneSource: 'CyberFundamentals Framework 2023 (Belgique)',
      titreColonneCible: titreColonneNIS2,
      colonneSource: colonneSourceCyFun23,
      colonneCible: colonneCibleSimple,
    },
  };

  const configurationCourante = $derived(configurationTableau[comparaison]);
</script>

{#snippet colonneSourceNIS2(exigenceSource: Exigence)}
  {const exigence = $derived(exigenceSource as ExigenceNis2)}
  <CelluleExigenceNis2 {exigence} />
{/snippet}

{#snippet colonneSourceISO(exigenceSource: Exigence)}
  {const exigence = $derived(exigenceSource as ExigenceISO)}
  <CelluleExigenceISO {exigence} />
{/snippet}

{#snippet colonneSourceAE(exigenceSource: Exigence)}
  {const exigence = $derived(exigenceSource as ExigenceAE)}
  <CelluleExigenceAE {exigence} />
{/snippet}

{#snippet colonneSourceCyFun23(exigenceSource: Exigence)}
  {const exigence = $derived(exigenceSource as ExigenceCyFun23)}
  <CelluleExigenceCyFun23 {exigence} />
{/snippet}

{#snippet colonneCibleSimple(exigences: ExigenceComparee[])}
  <CelluleSimpleExigencesCibles {exigences} />
{/snippet}

{#snippet niveau(exigence: Exigence)}
  <CelluleNiveauCorrespondance niveau={exigence.correspondance?.niveau ?? 'NA'} />
{/snippet}

{#snippet cible(exigence: Exigence)}
  {@render configurationCourante.colonneCible(exigence.correspondance?.exigences ?? [])}
{/snippet}

{#snippet observations(exigence: Exigence)}
  <p class="texte-detail-sm">{exigence.correspondance?.observations}</p>
{/snippet}

{#if exigences.length > 0 || chargement}
  <Tableau
    id="table-comparaison-nis2"
    titre="Comparaison NIS&nbsp;2"
    multiligne
    colonnes={[
      {
        clé: 'source',
        libellé: configurationCourante.titreColonneSource,
        contenu: configurationCourante.colonneSource,
      },
      { clé: 'niveauCorrespondance', libellé: 'Correspondance', contenu: niveau },
      { clé: 'cible', libellé: configurationCourante.titreColonneCible, contenu: cible },
      { clé: 'observations', libellé: 'Observations', contenu: observations },
    ]}
    lignes={exigences}
  />
{:else if $exigencesFiltrees.filtresActifs}
  <AucunResultat />
{/if}
