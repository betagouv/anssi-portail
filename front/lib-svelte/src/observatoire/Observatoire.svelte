<script lang="ts">
  import { onMount } from 'svelte';

  import '@graphiques/dsfrChart';

  import axios from 'axios';

  import NavigationTertiaire from '@navigation/NavigationTertiaire.svelte';
  import {
    récupèreDonnéesObservatoire,
    type DonnéesObservatoire,
    type FiltresObservatoire,
  } from '@passerelles/observatoire';

  import BandeFiltres from './BandeFiltres.svelte';
  import { aucunFiltre, résuméDesFiltres, type Référentiels } from './filtres';
  import OngletMenaceCyber from './OngletMenaceCyber.svelte';
  import OngletOrganisations from './OngletOrganisations.svelte';
  import OngletProjets from './OngletProjets.svelte';

  const onglets = [
    { label: 'Menace cyber', fragment: '#menace-cyber' },
    { label: 'Organisations', fragment: '#organisations' },
    { label: 'Projets', fragment: '#projets' },
  ];
  let ongletActif = $state('#menace-cyber');

  let données: DonnéesObservatoire | undefined = $state();
  let enErreur = $state(false);
  let filtres: FiltresObservatoire = $state(aucunFiltre());
  let référentiels: Référentiels = $state({ régions: [], départements: [], secteurs: [] });
  let dernierChargement = 0;

  const chargeLesDonnées = async () => {
    const chargement = ++dernierChargement;
    try {
      const nouvellesDonnées = await récupèreDonnéesObservatoire(filtres);
      if (chargement !== dernierChargement) return;
      données = nouvellesDonnées;
      enErreur = false;
    } catch {
      if (chargement === dernierChargement) enErreur = true;
    }
  };

  const chargeLesRéférentiels = async () => {
    const [régions, départements, secteurs] = await Promise.all([
      axios.get<Référentiels['régions']>('/api/annuaire/regions'),
      axios.get<Référentiels['départements']>('/api/annuaire/departements'),
      axios.get<Référentiels['secteurs']>('/api/annuaire/secteurs-activite'),
    ]);
    référentiels = { régions: régions.data, départements: départements.data, secteurs: secteurs.data };
  };

  const filtreLesDonnées = (nouveauxFiltres: FiltresObservatoire) => {
    filtres = nouveauxFiltres;
    chargeLesDonnées();
  };

  onMount(() => {
    chargeLesDonnées();
    chargeLesRéférentiels().catch(() => {});
  });
</script>

<header class="bandeau">
  <dsfr-container>
    <h1>Observatoire de la cybersécurité des organisations</h1>
    <p class="chapo">La menace, la maturité et l’engagement des organisations françaises dans leur sécurisation.</p>
    <p class="mention">
      Les données sont issues des usages de MesServicesCyber, de MonServiceSécurisé et du Panorama de la menace 2025.
    </p>
  </dsfr-container>
</header>

{#if ongletActif === '#organisations'}
  <BandeFiltres {filtres} {référentiels} surChangement={filtreLesDonnées} />
{/if}

<div class="contenu">
  <dsfr-container>
    {#if ongletActif === '#organisations'}
      <p class="vous-consultez">
        Vous consultez&nbsp;: <strong>{résuméDesFiltres(filtres, référentiels)}</strong>
      </p>
    {/if}
    <NavigationTertiaire liens={onglets} bind:lienActif={ongletActif} />

    {#if ongletActif === '#menace-cyber'}
      <OngletMenaceCyber données={données?.menaceCyber} {enErreur} />
    {:else if ongletActif === '#organisations'}
      <OngletOrganisations données={données?.organisations} {enErreur} />
    {:else if ongletActif === '#projets'}
      <OngletProjets données={données?.projets} {enErreur} />
    {/if}
  </dsfr-container>
</div>

<style lang="scss">
  @use '../../../assets/styles/responsive' as *;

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
    padding: 2rem 0 5rem;
    background: var(--background-alt-grey);
  }

  .vous-consultez {
    color: var(--text-mention-grey);
    font-size: 0.875rem;
    line-height: 1.5rem;

    strong {
      color: var(--text-default-grey);
    }
  }
</style>
