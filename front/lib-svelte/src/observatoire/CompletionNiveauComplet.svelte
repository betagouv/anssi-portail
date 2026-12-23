<script lang="ts">
  import { estSecretStatistique, type DonnéesObservatoire, type SeuilComplétion } from '@passerelles/observatoire';
  import ControleSegmente from '@ui/ControleSegmente.svelte';

  import ChiffreCle from './ChiffreCle.svelte';
  import DonneesInsuffisantes from './DonneesInsuffisantes.svelte';
  import EvolutionMensuelle from './EvolutionMensuelle.svelte';
  import { formateNombre, libelléDuSeuil } from './formatage';
  import Rangee from './Rangee.svelte';

  interface Props {
    complétions: DonnéesObservatoire['organisations']['complétions'];
  }

  let { complétions }: Props = $props();

  let seuil: SeuilComplétion = $state(50);

  const complétion = $derived(complétions.parSeuil.find((parSeuil) => parSeuil.seuil === seuil));
  const segments = $derived(
    complétions.parSeuil.map((parSeuil) => ({
      libelle: libelléDuSeuil(parSeuil.seuil),
      valeur: parSeuil.seuil,
    }))
  );
</script>

<div class="choix-seuil">
  <ControleSegmente
    taille="sm"
    libelle="Seuil de complétion du niveau complet"
    elements={segments}
    valeur={seuil}
    surChangement={(valeur) => (seuil = valeur)}
  />
</div>

{#if complétion && estSecretStatistique(complétion)}
  <Rangee>
    <DonneesInsuffisantes
      id="completion-niveau-complet"
      titre="Niveau complet&nbsp;: niveau de complétion"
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
      titre="Niveau complet&nbsp;: niveau de complétion"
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
