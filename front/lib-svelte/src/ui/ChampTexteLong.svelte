<script lang="ts">
  type Props = {
    aideSaisie?: string;
    id: string;
    libelle: string;
    libelleMasque?: boolean;
    lignes?: number;
    nom?: string;
    sousTitre?: string;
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
    valeur = $bindable(''),
  }: Props = $props();
</script>

<dsfr-textarea
  {id}
  hideLabel={libelleMasque}
  hint={sousTitre}
  label={libelle}
  name={nom ?? id}
  onvaluechanged={(e: CustomEvent<string>) => (valeur = e.detail)}
  placeholder={aideSaisie}
  rows={lignes}
  value={valeur}
></dsfr-textarea>
