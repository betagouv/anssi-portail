<script lang="ts" generics="Valeur extends string | number">
  import DsfrSegmented from '@lab-anssi/ui-kit/dsfr/DsfrSegmented.svelte';

  type Props = {
    elements: { valeur: Valeur; libelle: string; icone?: string }[];
    valeur: Valeur;
    libelle?: string;
    libelleMasque?: boolean;
    taille?: 'sm' | 'md';
    surChangement: (valeur: Valeur) => void;
  };

  const { elements, valeur, libelle, libelleMasque, taille, surChangement }: Props = $props();
  const idUnique = $props.id();
  const nomGroupe = `controle-segmente-${idUnique}`;
</script>

<DsfrSegmented
  legend={libelle}
  noLegend={libelleMasque}
  size={taille}
  hasIcon={elements.some((element) => !!element.icone)}
  elements={elements.map((element, index) => ({
    id: `${nomGroupe}-${index}`,
    name: nomGroupe,
    label: element.libelle,
    icon: element.icone,
    value: element.valeur,
  }))}
  value={valeur}
  onvaluechanged={(valeur) => surChangement(valeur as Valeur)}
/>
