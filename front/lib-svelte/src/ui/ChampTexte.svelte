<script lang="ts">
  type Props = {
    aideSaisie?: string;
    desactive?: boolean;
    id: string;
    libelle: string;
    libelleMasque?: boolean;
    messageErreur?: string;
    modele?: string;
    nom: string;
    requis?: boolean;
    sousTitre?: string;
    tailleMaximale?: number;
    type?: 'text' | 'email' | 'date';
    valeur?: string;
    statut?: 'default' | 'valid' | 'error' | 'info';
    oninput?: () => void;
    autocomplete?: string;
  };
  let {
    aideSaisie,
    autocomplete,
    desactive,
    id,
    libelle,
    libelleMasque,
    messageErreur,
    modele,
    nom,
    requis,
    sousTitre,
    tailleMaximale,
    type = 'text',
    valeur = $bindable(),
    statut = $bindable(),
    oninput,
  }: Props = $props();

  const onvaluechanged = (e: CustomEvent) => {
    valeur = e.detail;
    if (oninput) {
      oninput();
    }
  };
</script>

<dsfr-input
  {id}
  disabled={desactive}
  errorMessage={messageErreur}
  hint={sousTitre}
  label={libelle}
  hideLabel={libelleMasque}
  maxlength={tailleMaximale}
  name={nom}
  {onvaluechanged}
  pattern={modele}
  placeholder={aideSaisie}
  required={requis}
  {type}
  value={valeur}
  status={statut}
  {autocomplete}
>
  <label slot="seo">
    {libelle}
    <input
      disabled={desactive}
      maxlength={tailleMaximale}
      name={nom}
      pattern={modele}
      placeholder={aideSaisie}
      required={false}
      {type}
      value={valeur}
    />
  </label>
</dsfr-input>
