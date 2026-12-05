<script lang="ts">
  import { DsfrContainer } from '@lab-anssi/ui-kit';
  import type { Snippet } from 'svelte';

  type Mode = 'STANDARD' | 'LARGE';
  type Props = {
    mode?: Mode;
    children: Snippet;
  };
  const { mode = 'STANDARD', children }: Props = $props();
</script>

<div class="conteneur">
  <DsfrContainer fluid={mode === 'LARGE'}>
    <div class="marges" class:large={mode === 'LARGE'}>
      {@render children()}
    </div>
  </DsfrContainer>
</div>

<style lang="scss">
  .conteneur {
    padding-bottom: 72px;
  }

  .large {
    padding: 24px 24px 72px;
  }
</style>
