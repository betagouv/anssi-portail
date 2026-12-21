<script lang="ts">
  import DsfrButton from '@lab-anssi/ui-kit/dsfr/DsfrButton.svelte';

  import { variantesBouton, type TypeBouton } from './variantesBouton';

  export interface Props {
    etire?: boolean;
    libelle?: string;
    titre?: string;
    type?: TypeBouton;
    taille?: 'sm' | 'md' | 'lg';
    desactive?: boolean;
    boutonSoumission?: boolean;
    icone?: string;
    iconeSeule?: boolean;
    iconeADroite?: boolean;
    idFormulaire?: string;
    idsDescription?: string;
    surClic?: (e: MouseEvent | KeyboardEvent) => void;
    preset?: 'close' | 'tooltip' | 'fullscreen' | 'display' | 'account' | 'team' | 'briefcase' | 'sort';
  }

  const {
    etire,
    libelle,
    titre,
    type = 'primaire',
    taille = undefined,
    desactive = false,
    boutonSoumission = false,
    icone = '',
    iconeSeule = false,
    iconeADroite = false,
    idFormulaire,
    idsDescription,
    surClic,
    preset,
  }: Props = $props();

  const boutonType = $derived(boutonSoumission ? 'submit' : 'button');
  const hasIcon = $derived(!!icone);
  const iconPlace = $derived(iconeSeule ? 'only' : iconeADroite ? 'right' : 'left');
</script>

<span>
  <DsfrButton
    centered={etire}
    label={libelle}
    title={titre}
    kind={variantesBouton[type]}
    size={taille}
    type={boutonType}
    disabled={desactive || undefined}
    {hasIcon}
    icon={icone}
    {iconPlace}
    form={idFormulaire}
    aria-describedby={idsDescription}
    onclick={surClic}
    {preset}
  ></DsfrButton>
</span>
