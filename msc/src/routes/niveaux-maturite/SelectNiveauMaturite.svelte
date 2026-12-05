<script lang="ts">
  import { niveauxMaturite } from '$lib/niveaux-maturite/NiveauxMaturite.donnees';
  import type { IdNiveau } from '$lib/niveaux-maturite/NiveauxMaturite.type';
  import SelecteurSimple from '$lib/ui/SelecteurSimple.svelte';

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
