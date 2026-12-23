<script lang="ts">
  import ControleSegmente from '@ui/ControleSegmente.svelte';

  import { creeLeFragmentDeNavigation, type FragmentDeNavigation } from './fragmentDeNavigation.svelte';

  type Props = {
    elements: {
      id: string;
      titre: string;
      ancre?: string;
      icone?: string;
    }[];
    idÉlémentSélectionné?: string;
    fragmentDeNavigation?: FragmentDeNavigation;
    lorsDuClic?: (index: number) => void;
  };
  let {
    elements,
    idÉlémentSélectionné = $bindable(),
    fragmentDeNavigation = creeLeFragmentDeNavigation(),
    lorsDuClic,
  }: Props = $props();

  const indexÉlémentSélectionné = $derived.by(() => {
    const idx = elements.findIndex((e) => e.id === idÉlémentSélectionné);
    return idx >= 0 ? idx : 0;
  });

  const changeDeSection = (index: number) => {
    idÉlémentSélectionné = elements[index]?.id;
    if (lorsDuClic) {
      lorsDuClic(index);
      return;
    }
    const ancre = elements[index].ancre;
    if (ancre) {
      fragmentDeNavigation.changeSection(ancre, true);
    }
  };
</script>

<ControleSegmente
  libelleMasque
  elements={elements.map((e, idx) => ({
    libelle: e.titre,
    icone: e.icone,
    valeur: idx,
  }))}
  valeur={indexÉlémentSélectionné}
  surChangement={changeDeSection}
/>
