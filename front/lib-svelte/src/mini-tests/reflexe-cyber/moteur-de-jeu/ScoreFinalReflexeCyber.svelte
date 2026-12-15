<script lang="ts">
  import { onMount } from 'svelte';

  import EncartScore from '@mini-tests/resultat-mini-test/EncartScore.svelte';
  import RésultatMiniTest from '@mini-tests/resultat-mini-test/ResultatMiniTest.svelte';
  import PartageTest from '@test-maturite/partage/PartageTest.svelte';
  import EnteteAutonome from '@ui/EnteteAutonome.svelte';

  type Props = {
    réponses: boolean[];
    urlBase: string;
    mode?: 'autonome';
    surMontage: () => void;
  };

  const { réponses, urlBase, mode, surMontage }: Props = $props();

  const nombreDeQuestions = $derived(réponses.length);
  const nombreDeBonnesRéponses = $derived(réponses.filter((r) => r).length);

  const résumé = $derived.by(() => {
    const nombreDErreurs = nombreDeQuestions - nombreDeBonnesRéponses;
    switch (nombreDErreurs) {
      case 0:
        return 'Excellent. Vous avez adopté les bons réflexes.';
      case 1:
      case 2:
        return 'De bons réflexes, avec quelques points de vigilance.';
      case 3:
        return 'Vous avez certains bons réflexes, mais des points restent à renforcer.';
      default:
        return 'Les bons réflexes restent à acquérir.';
    }
  });
  onMount(() => surMontage());
</script>

{#if mode === 'autonome'}
  <dsfr-container>
    <EnteteAutonome {urlBase} />
  </dsfr-container>
{/if}

<RésultatMiniTest promotionParcours="allégé" {mode} {urlBase}>
  <EncartScore {nombreDeQuestions} {nombreDeBonnesRéponses} {réponses} {résumé} {urlBase} />
</RésultatMiniTest>

{#if mode !== 'autonome'}
  <dsfr-container>
    <PartageTest
      cheminPartagé="/reflexes-cyber-en-ligne/parcours"
      sujetMail="Comment réagirez-vous en cas de cyberattaque&#8239;?"
      typeDeRetour="reflexes-cyber"
    />
  </dsfr-container>
{/if}
