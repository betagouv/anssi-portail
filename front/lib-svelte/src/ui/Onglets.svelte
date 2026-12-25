<script lang="ts">
  import DsfrTabs from '@lab-anssi/ui-kit/dsfr/DsfrTabs.svelte';
  import type { Snippet } from 'svelte';

  type Props = {
    onglets: { id: string; libellé: string | Snippet; contenu: Snippet }[];
    indexActif?: number;
  };

  let { onglets, indexActif = $bindable(0) }: Props = $props();

  const tabs = $derived(
    onglets.map(({ id, libellé, contenu }) => ({
      id,
      label: typeof libellé === 'string' ? libellé : '',
      labelSnippet: typeof libellé === 'string' ? undefined : libellé,
      content: '',
      contentSnippet: contenu,
    }))
  );
</script>

<DsfrTabs {tabs} activeTabIndex={indexActif} ontabchanged={({ index }) => (indexActif = index)} />
