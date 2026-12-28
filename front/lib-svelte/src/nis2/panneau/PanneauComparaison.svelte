<script lang="ts">
  import Bouton from '@ui/Bouton.svelte';
  import type { Option } from '@ui/formulaire/SelecteurSimple';
  import SelecteurSimple from '@ui/formulaire/SelecteurSimple.svelte';

  import type { ReferentielSelectionne } from '../exigence.type';
  import BoutonReinitialisation from './BoutonReinitialisation.svelte';

  type Props = {
    estBureau: boolean;
    sensComparaison: 'NIS2_VERS_CIBLE' | 'SOURCE_VERS_NIS2';
    referentielSelectionne: ReferentielSelectionne | '';
    langueSelectionnee: 'FR' | 'EN';
  };

  let {
    estBureau,
    sensComparaison = $bindable(),
    referentielSelectionne = $bindable(),
    langueSelectionnee = $bindable('FR'),
  }: Props = $props();

  const inverseComparaison = () => {
    sensComparaison = sensComparaison === 'NIS2_VERS_CIBLE' ? 'SOURCE_VERS_NIS2' : 'NIS2_VERS_CIBLE';
  };

  const optionsReferentiels: Option<ReferentielSelectionne>[] = [
    { libelle: 'ISO 2700x', valeur: 'ISO' },
    { libelle: 'Annexe au Règlement d’exécution 2024/2690', valeur: 'AE' },
    { libelle: 'CyberFundamentals Framework 2023 (Belgique)', valeur: 'CyFun23' },
  ];

  const optionsLangues: Option<'FR' | 'EN'>[] = [
    { libelle: 'FR - Français', valeur: 'FR' },
    { libelle: 'EN - English', valeur: 'EN' },
  ];

  const selectionneLaLangue = (langue: 'FR' | 'EN') => {
    if (langue === 'EN') {
      window._paq?.push(['trackEvent', 'NIS2', 'Selection Langue', 'EN']);
    }
    langueSelectionnee = langue;
  };
</script>

<div class={['panneau-comparaison', { bureau: estBureau }]}>
  <div class="controles">
    <div class="conteneur">
      <div class="comparaison-libelle">
        <p class="texte-standard-md">Comparaison entre référentiels d'exigence</p>
        <p class="texte-mention-xs">
          Comparez les exigences issues du référentiel cyber français (ReCyF) applicables à NIS&nbsp;2 à celles d'autres
          référentiels.
        </p>
      </div>
      <div class={['selecteurs', { inverse: sensComparaison === 'SOURCE_VERS_NIS2' }]}>
        <div class="label-masque">
          <SelecteurSimple
            id="referentielNIS2"
            libelle="Référentiel de référence"
            libelleMasque
            options={[{ libelle: 'ReCyF (NIS 2)', valeur: 'NIS2' }]}
            valeurSelectionnee="NIS2"
            optionDefautIntitule=""
            desactive
          />
        </div>
        <Bouton
          libelle=""
          iconeSeule
          icone={estBureau ? 'arrow-left-right-line' : 'arrow-up-down-line'}
          type="tertiaire"
          surClic={inverseComparaison}
          titre="Inverse la comparaison"
        ></Bouton>
        <div class="label-masque">
          <SelecteurSimple
            id="referentielAutre"
            libelle="Référentiel à comparer"
            libelleMasque
            bind:valeurSelectionnee={referentielSelectionne}
            optionDefautIntitule="Sélectionner"
            optionDefautSelectionnable
            options={optionsReferentiels}
          />
        </div>
      </div>
    </div>
    <div class={{ 'label-masque': estBureau }}>
      <SelecteurSimple
        id="langue"
        libelle="Sélectionner la langue"
        libelleMasque={estBureau}
        bind:valeurSelectionnee={() => langueSelectionnee, selectionneLaLangue}
        optionDefautIntitule=""
        options={optionsLangues}
      />
    </div>
  </div>

  {#if estBureau}
    <div class="actions">
      <BoutonReinitialisation bind:langueSelectionnee bind:referentielSelectionne bind:sensComparaison />
    </div>
  {/if}
</div>

<style lang="scss">
  // Un label masqué sort du flux : on rétablit l'espace que laissait la marge du label vide.
  .label-masque {
    padding-top: 0.5rem;
  }

  .panneau-comparaison {
    display: flex;
    flex-direction: column;
    gap: 16px;

    .selecteurs {
      display: flex;
      flex-direction: column;
      gap: 16px;

      &.inverse {
        flex-direction: column-reverse;
      }
    }

    .controles {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    &.bureau {
      display: grid;
      gap: 24px;
      grid-template-rows: repeat(1, fit-content(100%));
      grid-template-columns: repeat(4, minmax(0, 1fr));

      .controles {
        display: grid;
        grid-column: 1 / span 3;
        grid-template-columns: repeat(3, 1fr);
        gap: 24px;
        align-items: end;
      }

      .selecteurs {
        display: grid;
        gap: 16px;
        grid-template-columns: 1fr 40px 1fr;
        align-items: flex-end;

        &.inverse {
          direction: rtl;

          > * {
            direction: ltr;
          }
        }
      }
    }

    .conteneur {
      align-self: stretch;
      display: flex;
      flex-direction: column;
      gap: 8px;
      grid-column: 1 / span 2;
      grid-row: 1;

      .comparaison-libelle {
        display: flex;
        flex-direction: column;
        gap: 4px;

        p {
          margin: 0;
        }
      }
    }

    .actions {
      display: flex;
      gap: 1.5rem;
      align-items: self-end;
    }
  }
</style>
