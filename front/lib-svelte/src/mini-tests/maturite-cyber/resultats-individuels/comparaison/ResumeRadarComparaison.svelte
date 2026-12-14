<script lang="ts">
  import { niveauxMaturite } from '@niveaux-maturite/NiveauxMaturite.donnees';
  import type { IdNiveau } from '@niveaux-maturite/NiveauxMaturite.type';
  import Accordeon from '@ui/Accordeon.svelte';
  import { arrondisAuCentieme } from '@utils/arrondis';

  import type { SerieRadar } from '../../../../test-maturite/graphiques/Serie';
  import type { IdRubrique } from '../../../../test-maturite/TestMaturite.type';
  import { rubriques } from '../../questionnaire/TestMaturite.donnees';

  interface Props {
    series: SerieRadar[];
    actif?: IdNiveau;
  }

  let { series, actif }: Props = $props();

  const rubriquesTrieesParLettre = rubriques.toSorted((a, b) => (a.lettre > b.lettre ? 1 : -1));

  const valeur = (idNiveau: string, idRubrique: IdRubrique) => {
    const serie = series.find((serie) => serie.id === idNiveau);
    if (!serie) return 0;
    return arrondisAuCentieme(serie.valeurs[idRubrique]);
  };
</script>

<div class="legende">
  {#each niveauxMaturite as niveau (niveau.id)}
    <div class="ligne-legende ligne-legende-{niveau.id}" class:actif={actif === niveau.id}>
      <span class="libelle">{niveau.label}</span>
    </div>
  {/each}
</div>

<div class="accordeon">
  {#each niveauxMaturite as niveau (niveau.id)}
    {@const libelle = `${niveau.label}${actif === niveau.id ? ' (votre niveau)' : ''}`}
    <Accordeon {libelle}>
      <ol>
        {#each rubriquesTrieesParLettre as rubrique (rubrique.id)}
          <li>
            <span class="lettre">{rubrique.lettre}</span> - {rubrique.label} - {valeur(niveau.id, rubrique.id)}/5
          </li>
        {/each}
      </ol>
    </Accordeon>
  {/each}
</div>

<style lang="scss">
  @use '../../../../../../assets/styles/responsive' as *;

  .legende {
    display: none;
    flex-direction: row;
    gap: 24px;
    justify-content: center;
    padding: 24px;
    @include a-partir-de(md) {
      display: flex;
    }
  }

  .ligne-legende {
    display: flex;
    gap: 10px;
    align-items: center;
    padding: 0 8px;

    &.actif {
      outline: 2px solid var(--border-default-blue-france);
      outline-offset: 6px;
      border-radius: 2px;
    }
  }

  .ligne-legende:before {
    width: 14px;
    height: 14px;
    border-radius: 7px;
    content: '';
    background-color: var(--couleur-puce);
  }

  .ligne-legende-insuffisant {
    --couleur-puce: #5c68e5;
  }

  .ligne-legende-emergent {
    --couleur-puce: #82b5f2;
  }

  .ligne-legende-intermediaire {
    --couleur-puce: #28598f;
  }

  .ligne-legende-confirme {
    --couleur-puce: #30a7ae;
  }

  .ligne-legende-optimal {
    --couleur-puce: #81eef5;
  }

  .accordeon {
    @include a-partir-de(md) {
      display: none;
    }

    ol {
      padding: 0;
      margin: 16px;
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 12px;
      .lettre {
        font-weight: bold;
      }
    }
  }
</style>
