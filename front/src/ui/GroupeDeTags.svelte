<script lang="ts">
  import DsfrTagsGroup from '@lab-anssi/ui-kit/dsfr/DsfrTagsGroup.svelte';

  type Props = {
    tags: { label: string; icon?: string }[];
    taille?: 'sm' | 'md';
    balise?: 'div' | 'ul';
  };

  const { tags, taille = 'md', balise = 'ul' }: Props = $props();
</script>

<DsfrTagsGroup {tags} size={taille} groupMarkup={balise} hasIcon={tags.some((tag) => !!tag.icon)} />
