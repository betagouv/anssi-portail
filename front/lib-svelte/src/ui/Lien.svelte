<script lang="ts">
  import DsfrButton from '@lab-anssi/ui-kit/dsfr/DsfrButton.svelte';
  import DsfrLink from '@lab-anssi/ui-kit/dsfr/DsfrLink.svelte';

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

  const iconPlace = $derived(iconeADroite ? 'right' : 'left');

  const traceClicVersMatomo = () => {
    const cible = href.startsWith('/') ? `${window.location.protocol}//${window.location.host}${href}` : href;
    window._paq?.push([
      'trackLink',
      cible,
      telechargement !== undefined ? 'download' : 'link',
      {
        dimension2: window.location.href,
      },
    ]);
  };
  const auClic = (e: MouseEvent | KeyboardEvent) => {
    traceClicVersMatomo();
    surClic?.(e);
  };

  const propriétésCommunes = $derived({
    id,
    href,
    label: libelle,
    title: titre ?? (blank ? `${libelle} - nouvelle fenêtre` : undefined),
    size: taille,
    hasIcon: !!icone,
    icon: icone,
    onclick: auClic,
    'data-source': source,
    'data-cible': cible,
    class: classe ? `matomo_ignore ${classe}` : 'matomo_ignore',
  });
</script>

{#if apparence === 'lien'}
  <span>
    <DsfrLink
      {...propriétésCommunes}
      {blank}
      detail={telechargementDetails}
      download={telechargement}
      {iconPlace}
      neutral={neutre}
    />
  </span>
{:else}
  <span>
    <DsfrButton
      {...propriétésCommunes}
      iconPlace={iconeSeule ? 'only' : iconPlace}
      markup="a"
      rel={blank ? 'noopener external' : undefined}
      target={blank ? '_blank' : '_self'}
      kind={variantesBouton[type]}
      centered={etire}
    />
  </span>
{/if}
