<script lang="ts">
  import { récupèreDonnéesObservatoire, type FiltresObservatoire } from '$lib/passerelles/observatoire';
  import NavigationTertiaire from '$lib/ui/navigation/NavigationTertiaire.svelte';

  import type { PageProps } from './$types';
  import { aucunFiltre, nombreDeFiltres } from './filtres';
  import OngletMenaceCyber from './OngletMenaceCyber.svelte';
  import OngletOrganisations from './OngletOrganisations.svelte';
  import OngletProjets from './OngletProjets.svelte';

  let { data }: PageProps = $props();

  const onglets = [
    { label: 'Menace cyber', fragment: '#menace-cyber' },
    { label: 'Organisations', fragment: '#organisations' },
    { label: 'Projets', fragment: '#projets' },
  ];
  let ongletActif = $state('#menace-cyber');

  let données = $derived(data.données);
  let enErreur = $derived(!data.données);
  let filtres: FiltresObservatoire = $state(aucunFiltre());
  let dernierChargement = 0;

  const filtreLesDonnées = async (nouveauxFiltres: FiltresObservatoire) => {
    filtres = nouveauxFiltres;
    const chargement = ++dernierChargement;
    if (nombreDeFiltres(filtres) === 0 && data.données) {
      données = data.données;
      enErreur = false;
      return;
    }
    try {
      const nouvellesDonnées = await récupèreDonnéesObservatoire(filtres);
      if (chargement !== dernierChargement) return;
      données = nouvellesDonnées;
      enErreur = false;
    } catch {
      if (chargement === dernierChargement) enErreur = true;
    }
  };
</script>

<div id="observatoire">
  <header class="bandeau">
    <dsfr-container>
      <h1>Les données de la cybersécurité des organisations</h1>
      <p class="chapo">La menace, la maturité et l’engagement des organisations françaises dans leur sécurisation.</p>
      <p class="mention">
        Les données sont issues des usages de MesServicesCyber, de MonServiceSécurisé et du Panorama de la menace 2025.
      </p>
    </dsfr-container>
  </header>

  <div class="contenu">
    <dsfr-container>
      <NavigationTertiaire liens={onglets} bind:lienActif={ongletActif} />

      {#if ongletActif === '#menace-cyber'}
        <OngletMenaceCyber données={données?.menaceCyber} {enErreur} />
      {:else}
        {#await import('$lib/ui/graphiques/dsfrChart') then}
          {#if ongletActif === '#organisations'}
            <OngletOrganisations
              données={données?.organisations}
              {enErreur}
              {filtres}
              référentiels={data.référentiels}
              surChangement={filtreLesDonnées}
            />
          {:else if ongletActif === '#projets'}
            <OngletProjets données={données?.projets} {enErreur} />
          {/if}
        {/await}
      {/if}
    </dsfr-container>
  </div>
</div>

<style lang="scss">
  @use '../../styles/responsive' as *;

  p {
    margin: 0;
  }

  .bandeau {
    padding: 3rem 0 2.5rem;
    border-bottom: 1px solid var(--border-default-grey);

    h1 {
      color: var(--text-title-grey);
      font-size: 2rem;
      line-height: 2.5rem;
      font-weight: bold;
      margin: 0 0 0.75rem;

      @include a-partir-de(md) {
        font-size: 2.5rem;
        line-height: 3rem;
      }
    }

    .chapo {
      color: var(--text-default-grey);
      font-size: 1.25rem;
      line-height: 2rem;
      margin-bottom: 0.75rem;
    }

    .mention {
      color: var(--text-default-grey);
      font-size: 0.875rem;
      line-height: 1.5rem;
    }
  }

  .contenu {
    padding: 0 0 5rem;
    background: var(--background-alt-grey);
  }
</style>
