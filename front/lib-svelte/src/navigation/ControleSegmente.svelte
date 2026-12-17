<script lang="ts">
  import { enPropriétéWebC } from '@plateforme/webComponent';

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

  const idUnique = $props.id();
  const nomGroupe = `controle-segmente-${idUnique}`;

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

<dsfr-segmented
  noLegend
  {hasIcon}
  elements={enPropriétéWebC(
    elements?.map((e, idx) => ({ id: e.id, name: nomGroupe, label: e.titre, icon: e.icone, value: idx }))
  )}
  value={indexÉlémentSélectionné}
  onvaluechanged={(e: CustomEvent<number>) => changeDeSection(e.detail)}
></dsfr-segmented>
