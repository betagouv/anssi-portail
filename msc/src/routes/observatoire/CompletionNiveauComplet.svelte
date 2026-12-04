<script lang="ts">
  import { formateNombre, libelléDuSeuil } from '$msc/observatoire/formatage';
  import { estSecretStatistique, type DonnéesObservatoire, type SeuilComplétion } from '$msc/passerelles/observatoire';

  import { enPropriétéWebC } from '@plateforme/webComponent';

  import ChiffreCle from './ChiffreCle.svelte';
  import DonneesInsuffisantes from './DonneesInsuffisantes.svelte';
  import EvolutionMensuelle from './EvolutionMensuelle.svelte';
  import Rangee from './Rangee.svelte';

  interface Props {
    complétions: DonnéesObservatoire['organisations']['complétions'];
  }

  let { complétions }: Props = $props();

  let seuil: SeuilComplétion = $state(50);

  const complétion = $derived(complétions.parSeuil.find((parSeuil) => parSeuil.seuil === seuil));
  const segments = $derived(
    complétions.parSeuil.map((parSeuil) => ({
      id: `seuil-completion-${parSeuil.seuil}`,
      name: 'seuil-completion',
      label: libelléDuSeuil(parSeuil.seuil),
      value: parSeuil.seuil,
    }))
  );
</script>

<div class="choix-seuil">
  <dsfr-segmented
    size="sm"
    legend="Seuil de complétion du niveau complet"
    elements={enPropriétéWebC(segments)}
    value={seuil}
    onvaluechanged={(e: CustomEvent<SeuilComplétion>) => (seuil = e.detail)}
  ></dsfr-segmented>
</div>

{#if complétion && estSecretStatistique(complétion)}
  <Rangee>
    <DonneesInsuffisantes
      id="completion-niveau-complet"
      titre="Niveau complet&nbsp;: complétion globale"
      source={complétions.source}
      date={complétions.date}
    />
    <DonneesInsuffisantes
      id="evolution-completion-niveau-complet"
      titre="Évolution par mois (cumul)"
      source={complétions.source}
      date={complétions.date}
    />
  </Rangee>
{:else if complétion}
  <Rangee>
    <ChiffreCle
      id="completion-niveau-complet"
      titre="Niveau complet&nbsp;: complétion globale"
      valeur={formateNombre(complétion.total)}
      infobulle="Nombre d’organisations qui ont appliqué au moins la part choisie (50&nbsp;%, 80&nbsp;% ou 100&nbsp;%) des mesures du niveau complet."
      source={complétions.source}
      date={complétions.date}
    />
    <EvolutionMensuelle
      id="evolution-completion-niveau-complet"
      série={complétion.cumulMensuel}
      libellé="Complétion {libelléDuSeuil(seuil)}"
      infobulle="Évolution du nombre d’organisations qui ont appliqué au moins la part choisie (50&nbsp;%, 80&nbsp;% ou 100&nbsp;%) des mesures du niveau complet."
      source={complétions.source}
      date={complétions.date}
    />
  </Rangee>
{/if}

<style lang="scss">
  .choix-seuil {
    margin-top: 1.5rem;
  }
</style>
