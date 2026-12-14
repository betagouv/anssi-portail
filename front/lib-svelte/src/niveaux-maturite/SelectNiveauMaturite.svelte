<script lang="ts">
  import SelecteurSimple from '@test-maturite/selecteurs/SelecteurSimple.svelte';

  import { niveauxMaturite } from './NiveauxMaturite.donnees';
  import type { IdNiveau } from './NiveauxMaturite.type';

  type Props = {
    id?: string;
    libelle: string;
    libelleMasque?: boolean;
    idNiveauSelectionne: IdNiveau;
  };
  let {
    id = undefined,
    libelle = 'Sélectionner un niveau de maturité',
    libelleMasque = false,
    idNiveauSelectionne = $bindable(),
  }: Props = $props();
</script>

<SelecteurSimple
  {id}
  {libelle}
  {libelleMasque}
  options={niveauxMaturite.map((niveau) => ({
    valeur: niveau.id,
    libelle: niveau.label,
  }))}
  bind:valeurSelectionnee={idNiveauSelectionne}
/>
