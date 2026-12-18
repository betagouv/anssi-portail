<script lang="ts">
  import { estServeur } from '@plateforme/environnement';
  import { clic } from '@directives/actions.svelte';

  import { variantesBouton, type TypeBouton } from './variantesBouton';

  export type Props = {
    apparence?: 'lien' | 'bouton';
    blank?: boolean;
    etire?: boolean;
    href: string;
    icone?: string;
    iconeSeule?: boolean;
    iconeADroite?: boolean;
    id?: string;
    libelle: string;
    neutre?: boolean;
    taille?: 'sm' | 'md' | 'lg';
    telechargement?: string;
    telechargementDetails?: string;
    titre?: string;
    type?: TypeBouton;
    source?: string;
    cible?: string;
    classe?: string;
    surClic?: (e: MouseEvent | KeyboardEvent) => void;
  };
  const {
    apparence = 'lien',
    blank,
    etire,
    href,
    icone = '',
    iconeSeule,
    iconeADroite,
    id,
    libelle,
    neutre,
    taille,
    telechargement,
    telechargementDetails,
    titre,
    type = 'primaire',
    source,
    cible,
    classe,
    surClic,
  }: Props = $props();

  const hasIcon = $derived(!!icone);
  const iconPlace = $derived(iconeADroite ? 'right' : 'left');
  const titreDuLien = $derived(titre ?? (blank ? `${libelle} - nouvelle fenêtre` : undefined));

  const traceClicVersMatomo = () => {
    const cible = href.startsWith('/') ? `${window.location.protocol}//${window.location.host}${href}` : href;
    window._paq?.push([
      'trackLink',
      cible,
      telechargement ? 'download' : 'link',
      {
        dimension2: window.location.href,
      },
    ]);
  };
  const auClic = (e: MouseEvent | KeyboardEvent) => {
    traceClicVersMatomo();
    surClic?.(e);
  };
</script>

{#if estServeur}
  <a {href}>{libelle}</a>
{:else if apparence == 'lien'}
  <dsfr-link
    {blank}
    detail={telechargementDetails}
    download={telechargement}
    has-icon={hasIcon}
    {href}
    icon={icone}
    icon-place={iconPlace}
    {id}
    label={libelle}
    title={titreDuLien}
    neutral={neutre}
    size={taille}
    use:clic={auClic}
    data-source={source}
    data-cible={cible}
    class={classe}
  ></dsfr-link>
{:else}
  <dsfr-button
    label={libelle}
    title={titreDuLien}
    size={taille}
    has-icon={hasIcon}
    icon={icone}
    icon-place={iconeSeule ? 'only' : iconPlace}
    {id}
    markup="a"
    {href}
    target={blank ? '_blank' : '_self'}
    kind={variantesBouton[type]}
    use:clic={auClic}
    centered={etire}
    data-source={source}
    data-cible={cible}
    class={classe}
  ></dsfr-button>
{/if}

<style lang="scss">
  dsfr-link {
    color: inherit;
  }
</style>
