<script lang="ts">
  import type { Component, Snippet } from 'svelte';

  import Badge from '@ui/Badge.svelte';
  import Lien from '@ui/Lien.svelte';

  import type { Mesure } from './mesures/mesure';

  interface Props {
    mesure: Mesure;
    badges?: Snippet;
    horizontal?: boolean;
  }

  const { mesure, badges, horizontal = false }: Props = $props();
  const typeDeLien = $derived(mesure.estPriseEnCompte ? 'secondaire' : 'primaire');
  const libelleDeLien = $derived(mesure.estPriseEnCompte ? 'Accéder au détail' : "Passer à l'action");
  const titre = $derived(mesure.phraseAccroche || mesure.titre);
  const description = $derived(mesure.phraseAccroche ? mesure.titre : undefined);
  let survol = $state(false);

  const vignettesAnimées = import.meta.glob<{ default: Component<{ survol: boolean }> } | undefined>(
    './animation/mesures/Mesure*.svelte'
  );

  const vignetteAnimée = $derived.by(async () => {
    try {
      return (await vignettesAnimées[`./animation/mesures/Mesure${mesure.id.replaceAll('.', '')}.svelte`]?.())?.default;
    } catch {
      // On se rabat sur une vignette figée, on ignore les erreurs de chargement qui peuvent survenir
    }
  });
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<dsfr-card
  {description}
  enlarge={false}
  has-badge={!!badges || undefined}
  horizontal={horizontal || undefined}
  has-buttons={true}
  has-description="true"
  has-header-badge={mesure.estPriseEnCompte || undefined}
  no-link={true}
  src={`/assets/images/parcours-securisation/mesure-${mesure.id}.avif`}
  title={titre}
  size="sm"
  onmouseenter={() => (survol = true)}
  onmouseleave={() => (survol = false)}
>
  <div slot="headerbadges">
    <Badge accent="green-emeraude" icone="checkbox-circle-fill" libellé="Prise en compte" taille="sm"></Badge>
  </div>
  {@render badges?.()}
  <div slot="buttonsgroup" class="actions-carte">
    <Lien apparence="bouton" href={`/mesures/${mesure.id}`} type={typeDeLien} libelle={libelleDeLien} etire={true}
    ></Lien>
  </div>

  {#await vignetteAnimée}
    Chargement…
  {:then VignetteAnimée}
    {#if VignetteAnimée}
      <div slot="image" class="image" class:horizontal>
        <VignetteAnimée {survol} />
      </div>
    {/if}
  {/await}
</dsfr-card>

<style lang="scss">
  @use '../../../assets/styles/responsive.scss' as *;

  .actions-carte {
    display: flex;
    flex-direction: column;
  }
  .image {
    display: flex;
    flex-direction: column;

    @include a-partir-de(md) {
      &.horizontal {
        --flex-vignette: none;
        --hauteur-vignette: 100%;
        --largeur-vignette: auto;
        align-items: center;
        flex-direction: row;
        height: 100%;
        justify-content: center;
        overflow: hidden;
      }
    }
  }
</style>
