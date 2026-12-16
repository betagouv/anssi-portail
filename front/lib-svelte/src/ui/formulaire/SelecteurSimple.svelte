<script lang="ts">
  import { enPropriétéWebC } from '@plateforme/webComponent';
  import type { Option } from '@ui/formulaire/SelecteurSimple';

  type Props = {
    enErreur?: boolean;
    id?: string;
    libelle: string;
    libelleMasque?: boolean;
    messageErreur?: string;
    optionDefautIntitule?: string;
    optionDefautSelectionnable?: boolean;
    options: Option[];
    valeurSelectionnee: string | object;
  };

  let {
    enErreur,
    id = `select-${Math.random().toString(36).substring(2, 15)}`,
    libelle,
    libelleMasque = false,
    messageErreur,
    optionDefautIntitule = 'Sélectionner une option',
    optionDefautSelectionnable = false,
    options,
    valeurSelectionnee = $bindable(),
  }: Props = $props();
</script>

<dsfr-select
  {id}
  errorMessage={messageErreur}
  hideLabel={libelleMasque}
  label={libelle}
  onvaluechanged={(e: CustomEvent<string | object>) => (valeurSelectionnee = e.detail)}
  options={enPropriétéWebC(options.map((o) => ({ label: o.libelle, value: o.valeur })))}
  placeholder={optionDefautIntitule}
  placeholderDisabled={!optionDefautSelectionnable}
  status={enErreur ? 'error' : undefined}
  value={valeurSelectionnee}
>
</dsfr-select>
