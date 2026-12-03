<script lang="ts">
  import { enPropriétéWebC } from '@plateforme/webComponent';

  import type { Option } from './SelecteurSimple';

  type Props = {
    id?: string;
    libelle: string;
    libelleMasque?: boolean;
    options: Option[];
    valeurSelectionnee: string | object;
    optionDefautIntitule?: string;
    optionDefautSelectionnable?: boolean;
  };

  let {
    id = `select-${Math.random().toString(36).substring(2, 15)}`,
    libelle,
    libelleMasque = false,
    options,
    valeurSelectionnee = $bindable(),
    optionDefautIntitule = 'Sélectionner une option',
    optionDefautSelectionnable = false,
  }: Props = $props();
</script>

<dsfr-select
  {id}
  label={libelle}
  hideLabel={libelleMasque}
  placeholder={optionDefautIntitule}
  placeholderDisabled={!optionDefautSelectionnable}
  options={enPropriétéWebC(options.map((o) => ({ label: o.libelle, value: o.valeur })))}
  value={valeurSelectionnee}
  onvaluechanged={(e: CustomEvent<string | object>) => (valeurSelectionnee = e.detail)}
>
</dsfr-select>
