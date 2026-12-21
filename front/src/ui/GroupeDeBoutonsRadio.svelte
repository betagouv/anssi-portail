<script lang="ts" generics="Valeur extends string | number | null | undefined">
  import DsfrRadiosGroup from '@lab-anssi/ui-kit/dsfr/DsfrRadiosGroup.svelte';

  type Radio = {
    id: string;
    libellé: string;
    valeur: NonNullable<Valeur>;
    astuce?: string;
    désactivé?: boolean;
  };

  type Props = {
    id?: string;
    nom?: string;
    légende?: string;
    astuce?: string;
    radios: Radio[];
    valeur: Valeur;
    riche?: boolean;
    enLigne?: boolean;
    enErreur?: boolean;
    messageErreur?: string;
  };

  const idUnique = $props.id();
  let {
    id = idUnique,
    nom = id,
    légende = '',
    astuce,
    radios,
    valeur = $bindable(),
    riche,
    enLigne,
    enErreur,
    messageErreur,
  }: Props = $props();
</script>

<DsfrRadiosGroup
  {id}
  name={nom}
  legend={légende}
  hint={astuce}
  rich={riche}
  inline={enLigne}
  radios={radios.map((radio) => ({
    id: radio.id,
    name: nom,
    label: radio.libellé,
    value: String(radio.valeur),
    hint: radio.astuce,
    disabled: radio.désactivé,
  }))}
  status={enErreur ? 'error' : 'default'}
  errorMessage={messageErreur}
  bind:value={
    () => (valeur == null ? undefined : String(valeur)),
    (sélection) => {
      const radio = radios.find((radio) => String(radio.valeur) === sélection);
      if (radio) valeur = radio.valeur;
    }
  }
/>
