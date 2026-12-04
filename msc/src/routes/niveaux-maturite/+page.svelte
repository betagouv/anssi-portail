<script lang="ts">
  import { niveauxMaturite } from '$msc/niveaux-maturite/NiveauxMaturite.donnees';
  import type { IdNiveau } from '$msc/niveaux-maturite/NiveauxMaturite.type';
  import type { PropriétésFilAriane } from '$msc/ui/filAriane';
  import Heros from '$msc/ui/Heros.svelte';

  import IllustrationNiveauMaturite from './IllustrationNiveauMaturite.svelte';
  import SelectNiveauMaturite from './SelectNiveauMaturite.svelte';

  const COLONNES = 5;

  let idNiveauxSelectionnes: IdNiveau[] = $state([]);
  for (let i = 0; i < COLONNES; i++) {
    idNiveauxSelectionnes.push(niveauxMaturite[i].id);
  }

  let niveauxSelectionnes = $derived(
    idNiveauxSelectionnes.map((id) => niveauxMaturite.find((niveau) => niveau.id === id)!)
  );
  const propriétésFilAriane: PropriétésFilAriane = { feuille: '5 niveaux de maturité cyber' };
</script>

<div id="niveaux-maturite">
  <Heros
    description="Découvrez les différents niveaux de maturité cyber, de l’organisation en phase de découverte à celle atteignant une posture optimale."
    format="banniere"
    {propriétésFilAriane}
    theme="clair"
    titre="5 niveaux de maturité cyber"
  />

  <!-- eslint-disable @typescript-eslint/no-unused-vars -->
  <dsfr-container class="niveaux">
    <div class="contenu-section">
      <div class="selecteurs">
        {#each { length: COLONNES } as _, i (i)}
          <SelectNiveauMaturite
            libelle={`Niveau de maturité ${i + 1}`}
            libelleMasque
            bind:idNiveauSelectionne={idNiveauxSelectionnes[i]}
          />
        {/each}
      </div>
      <div class="grille-haute">
        {#each { length: COLONNES } as _, i (i)}
          <IllustrationNiveauMaturite niveauSelectionne={niveauxSelectionnes[i]} />
        {/each}

        {#each { length: COLONNES } as _, i (i)}
          <p class="description">{niveauxSelectionnes[i].description}</p>
        {/each}
      </div>

      <h2>Les 6 critères pour évaluer votre maturité cyber</h2>

      <div class="details">
        <div class="detail">
          <h3>Prise en compte du risque</h3>
          {#each { length: COLONNES } as _, i (i)}
            <p>{niveauxSelectionnes[i].priseEnCompteRisque}</p>
          {/each}
        </div>

        <div class="detail">
          <h3>Posture à l'égard de la cyber</h3>
          {#each { length: COLONNES } as _, i (i)}
            <p>{niveauxSelectionnes[i].posture}</p>
          {/each}
        </div>

        <div class="detail">
          <h3>Pilotage de la sécurité</h3>
          {#each { length: COLONNES } as _, i (i)}
            <p>{niveauxSelectionnes[i].pilotage}</p>
          {/each}
        </div>

        <div class="detail">
          <h3>Ressources humaines</h3>
          {#each { length: COLONNES } as _, i (i)}
            <p>{niveauxSelectionnes[i].ressourcesHumaines}</p>
          {/each}
        </div>

        <div class="detail">
          <h3>Budget</h3>
          {#each { length: COLONNES } as _, i (i)}
            <p>{niveauxSelectionnes[i].budget}</p>
          {/each}
        </div>

        <div class="detail">
          <h3>Adoption des solutions cyber</h3>
          {#each { length: COLONNES } as _, i (i)}
            <p>{niveauxSelectionnes[i].adoptionSolutions}</p>
          {/each}
        </div>

        <div class="detail">
          <h3>Niveau de sécurité</h3>
          {#each { length: COLONNES } as _, i (i)}
            <p>{niveauxSelectionnes[i].niveauSecurite}</p>
          {/each}
        </div>
      </div>
    </div>
  </dsfr-container>
</div>

<style lang="scss">
  @use '../../../../front/assets/styles/responsive' as *;

  h2,
  h3,
  p {
    padding: 0;
    margin: 0;
  }

  .niveaux {
    padding: 0 0 48px;

    .contenu-section {
      display: flex;
      flex-direction: column;

      h2 {
        margin: 24px 0;
        font-size: 1.75rem;
        line-height: 2.25rem;
      }

      h3 {
        margin-top: 24px;
        font-size: 1.125rem;
        line-height: 1.5rem;
      }

      p {
        padding: 16px 0 32px;
      }

      .description {
        font-size: 1.125rem;
        line-height: 1.5rem;
        margin-bottom: 0;
      }

      .details {
        p {
          border-bottom: 1px solid var(--border-default-grey);
        }
      }
    }
  }

  .selecteurs,
  .grille-haute {
    display: grid;
    gap: 16px;
    grid-template-columns: 1fr;

    @include a-partir-de(xs2) {
      grid-template-columns: repeat(2, 1fr);
    }
    @include a-partir-de(sm) {
      grid-template-columns: repeat(5, minmax(50px, 1fr));
    }
  }

  .selecteurs {
    position: sticky;
    top: 0;
    background: white;
    padding: 32px 0 24px;
    z-index: 10;
  }

  .grille-haute {
    grid-template-rows: 220px 1fr;
  }

  .detail {
    display: grid;
    grid-template-rows: auto;
    gap: 16px;
    grid-template-columns: 1fr;

    @include a-partir-de(xs2) {
      grid-template-columns: repeat(2, minmax(50px, 1fr));
    }

    @include a-partir-de(sm) {
      grid-template-columns: repeat(5, minmax(50px, 1fr));
    }

    h3 {
      grid-column: 1/-1;
    }
  }

  .selecteurs > :global(dsfr-select),
  .grille-haute > p,
  .detail > p {
    &:nth-of-type(2) {
      display: none;

      @include a-partir-de(xs2) {
        display: block;
      }
    }

    &:nth-of-type(n + 3) {
      display: none;
      @include a-partir-de(sm) {
        display: block;
      }
    }
  }
</style>
