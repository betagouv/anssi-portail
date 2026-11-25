<script lang="ts">
  import { DsfrButton, DsfrLink } from '@lab-anssi/ui-kit';
  import { onMount } from 'svelte';

  import { estServeur } from '@plateforme/environnement';
  import { clic } from '@directives/actions.svelte';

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
    type?:
      'primaire' | 'primaire-inverse' | 'secondaire' | 'secondaire-inverse' | 'tertiaire' | 'tertiaire-sans-bordure';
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
    type,
    source,
    cible,
    classe,
    surClic,
  }: Props = $props();

  // L’hydratation Kit démarre avec la même ancre que le rendu serveur.
  let afficheAncre = $state(estServeur || import.meta.env.MSC_SVELTEKIT === true);
  onMount(() => {
    afficheAncre = false;
  });

  const hasIcon = $derived(!!icone);
  const iconPlace = $derived(iconeADroite ? 'right' : 'left');

  const kind = $derived(
    type
      ? (
          {
            primaire: 'primary',
            'primaire-inverse': 'inverted-primary',
            secondaire: 'secondary',
            'secondaire-inverse': 'inverted-secondary',
            tertiaire: 'tertiary',
            'tertiaire-sans-bordure': 'tertiary-no-outline',
          } as const
        )[type]
      : 'primary'
  );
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

{#if afficheAncre}
  {#if apparence === 'bouton'}
    <DsfrButton
      markup="a"
      label={libelle}
      title={titre}
      size={taille}
      {hasIcon}
      icon={icone}
      iconPlace={iconeSeule ? 'only' : iconPlace}
      {id}
      {href}
      target={blank ? '_blank' : undefined}
      {kind}
      centered={etire}
      class={classe}
      data-source={source}
      data-cible={cible}
    />
  {:else}
    <DsfrLink
      {blank}
      title={titre}
      detail={telechargementDetails}
      download={telechargement ? '' : undefined}
      {hasIcon}
      {href}
      icon={icone}
      {iconPlace}
      {id}
      label={libelle}
      neutral={neutre}
      size={taille}
    />
  {/if}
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
    title={titre}
    size={taille}
    has-icon={hasIcon}
    icon={icone}
    icon-place={iconeSeule ? 'only' : iconPlace}
    {id}
    markup="a"
    {href}
    target={blank ? '_blank' : undefined}
    {kind}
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
