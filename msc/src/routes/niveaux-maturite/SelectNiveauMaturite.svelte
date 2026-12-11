<script lang="ts">
  import { niveauxMaturite } from '$lib/niveaux-maturite/NiveauxMaturite.donnees';
  import type { IdNiveau } from '$lib/niveaux-maturite/NiveauxMaturite.type';
  import SelecteurSimple from '$lib/ui/SelecteurSimple.svelte';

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
