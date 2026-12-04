<script lang="ts">
  import { niveauxMaturite } from '$msc/niveaux-maturite/NiveauxMaturite.donnees';
  import type { IdNiveau } from '$msc/niveaux-maturite/NiveauxMaturite.type';
  import SelecteurSimple from '$msc/test-maturite/SelecteurSimple.svelte';

  type Props = {
    id?: string;
    libelle: string;
    idNiveauSelectionne: IdNiveau;
  };
  let {
    id = undefined,
    libelle = 'Sélectionner un niveau de maturité',
    idNiveauSelectionne = $bindable(),
  }: Props = $props();
</script>

<SelecteurSimple
  {id}
  {libelle}
  options={niveauxMaturite.map((niveau) => ({
    valeur: niveau.id,
    libelle: niveau.label,
  }))}
  bind:valeurSelectionnee={idNiveauSelectionne}
/>
