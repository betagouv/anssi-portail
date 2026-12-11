<script lang="ts">
  import { DsfrSegmented } from '@lab-anssi/ui-kit';

  import { creeLeFragmentDeNavigation, type FragmentDeNavigation } from '$lib/navigation/fragmentDeNavigation.svelte';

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

  const groupe = $props.id();
  const hasIcon = $derived(elements.some((e) => !!e.icone));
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

<DsfrSegmented
  noLegend
  {hasIcon}
  elements={elements.map((e, idx) => ({
    id: groupe + '-' + e.id,
    name: groupe,
    label: e.titre,
    icon: e.icone,
    value: idx,
  }))}
  value={indexÉlémentSélectionné}
  onvaluechanged={(index) => changeDeSection(Number(index))}
></DsfrSegmented>
