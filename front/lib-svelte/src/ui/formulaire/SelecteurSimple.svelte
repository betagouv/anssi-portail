<script lang="ts" generics="Valeur extends string">
  import DsfrSelect from '@lab-anssi/ui-kit/dsfr/DsfrSelect.svelte';

  import type { Option } from '@ui/formulaire/SelecteurSimple';

  type Props = {
    desactive?: boolean;
    enErreur?: boolean;
    id?: string;
    libelle: string;
    libelleMasque?: boolean;
    messageErreur?: string;
    optionDefautIntitule?: string;
    optionDefautSelectionnable?: boolean;
    options: Option<Valeur>[];
    texteAide?: string;
    valeurSelectionnee: Valeur;
  };

  const idUnique = $props.id();
  let {
    desactive,
    enErreur,
    id = idUnique,
    libelle,
    libelleMasque = false,
    messageErreur,
    optionDefautIntitule = 'Sélectionner une option',
    optionDefautSelectionnable = false,
    options,
    texteAide,
    valeurSelectionnee = $bindable(),
  }: Props = $props();
</script>

<DsfrSelect
  {id}
  hint={texteAide}
  disabled={desactive}
  errorMessage={messageErreur}
  hideLabel={libelleMasque}
  label={libelle}
  onvaluechanged={(valeur) => (valeurSelectionnee = valeur as Valeur)}
  options={options.map((o) => ({ label: o.libelle, value: o.valeur }))}
  placeholder={optionDefautIntitule}
  placeholderDisabled={!optionDefautSelectionnable}
  status={enErreur ? 'error' : undefined}
  value={valeurSelectionnee}
/>
