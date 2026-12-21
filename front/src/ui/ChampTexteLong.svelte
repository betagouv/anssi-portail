<script lang="ts">
  import DsfrTextarea from '@lab-anssi/ui-kit/dsfr/DsfrTextarea.svelte';

  type Props = {
    aideSaisie?: string;
    id: string;
    libelle: string;
    libelleMasque?: boolean;
    lignes?: number;
    nom?: string;
    sousTitre?: string;
    tailleMaximale?: number;
    valeur?: string;
  };

  let {
    aideSaisie,
    id,
    libelle,
    libelleMasque = false,
    lignes = 3,
    nom,
    sousTitre,
    tailleMaximale,
    valeur = $bindable(''),
  }: Props = $props();
</script>

<DsfrTextarea
  {id}
  hideLabel={libelleMasque}
  hint={sousTitre}
  label={libelle}
  maxlength={tailleMaximale}
  name={nom ?? id}
  placeholder={aideSaisie}
  rows={lignes}
  bind:value={valeur}
/>
