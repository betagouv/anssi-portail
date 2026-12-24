<script lang="ts" generics="Ligne extends object">
  import DsfrTable from '@lab-anssi/ui-kit/dsfr/DsfrTable.svelte';
  import type { Snippet } from 'svelte';

  type Props = {
    id: string;
    titre: string;
    colonnes: { clé: string; libellé: string; contenu?: Snippet<[Ligne]> }[];
    lignes: Ligne[];
    multiligne?: boolean;
  };

  const { id, titre, colonnes, lignes, multiligne = false }: Props = $props();

  const columns = $derived(
    colonnes.map(({ clé, libellé, contenu }) => ({
      key: clé,
      label: libellé,
      multiline: multiligne,
      // Le kit transmet la ligne d'origine au snippet, avec son index.
      contentSnippet: contenu as Snippet<[Record<string, unknown>, number]> | undefined,
    }))
  );
</script>

<DsfrTable {id} caption={titre} noCaption multiline={multiligne} {columns} rows={lignes as Record<string, unknown>[]} />
