<script lang="ts">
  import DsfrTag from '@lab-anssi/ui-kit/dsfr/DsfrTag.svelte';

  import type { CouleurIllustrativeDsfr } from './couleurDsfr.type';

  type Props = {
    libellé: string;
    taille?: 'sm' | 'md';
    icone?: string;
    accent?: CouleurIllustrativeDsfr;
    href?: string;
    sélectionné?: boolean;
    surSélection?: (sélectionné: boolean) => void;
  };

  const { libellé, taille = 'md', icone, accent, href, sélectionné, surSélection }: Props = $props();

  const type = $derived(href ? 'clickable' : sélectionné !== undefined ? 'pressable' : 'default');
</script>

<DsfrTag
  label={libellé}
  size={taille}
  icon={icone}
  hasIcon={!!icone}
  {accent}
  {href}
  {type}
  pressed={sélectionné}
  onselected={() => surSélection?.(true)}
  onunselected={() => surSélection?.(false)}
/>
