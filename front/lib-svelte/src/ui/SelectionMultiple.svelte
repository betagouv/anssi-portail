<script lang="ts">
  import MultiSelect from '@lab-anssi/ui-kit/composants/MultiSelect.svelte';

  type Props = {
    id: string;
    libelle: string;
    aideSaisie?: string;
    options: { id: string; valeur: string; libelle: string }[];
    valeurs: string[];
    statut?: 'default' | 'valid' | 'error';
    messageErreur?: string;
    surChangement: (valeurs: string[]) => void;
  };

  const { id, libelle, aideSaisie, options, valeurs, statut, messageErreur, surChangement }: Props = $props();
</script>

<MultiSelect
  {id}
  label={libelle}
  placeholder={aideSaisie}
  options={options.map((option) => ({ id: option.id, label: option.libelle, value: option.valeur }))}
  values={valeurs}
  status={statut}
  errorMessage={messageErreur}
  onvalueschanged={surChangement}
/>
