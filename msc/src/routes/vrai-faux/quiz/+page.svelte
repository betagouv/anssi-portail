<script lang="ts">
  import QuizVraiFaux from '$lib/mini-tests/vrai-faux/moteur-de-jeu/QuizVraiFaux.svelte';

  import type { PageProps } from './$types';

  const { data }: PageProps = $props();
</script>

<div id="mini-test-vrai-faux-quiz"><QuizVraiFaux questions={data.questions} /></div>
