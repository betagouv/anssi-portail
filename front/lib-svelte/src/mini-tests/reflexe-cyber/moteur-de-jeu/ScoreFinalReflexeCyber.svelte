<script lang="ts">
  import EncartScore from '@mini-tests/resultat-mini-test/EncartScore.svelte';
  import RésultatMiniTest from '@mini-tests/resultat-mini-test/ResultatMiniTest.svelte';
  import EnteteAutonome from '@ui/EnteteAutonome.svelte';

  import PartageTest from '../../PartageTest.svelte';

  type Props = {
    réponses: boolean[];
    urlBase: string;
    mode?: 'autonome';
  };

  const { réponses, urlBase, mode }: Props = $props();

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
</script>

{#if mode === 'autonome'}
  <div class="dsfr-container">
    <EnteteAutonome {urlBase} />
  </div>
{/if}

<RésultatMiniTest titrePage="Résultat du test Réflexes cyber" promotionParcours="allégé" {mode} {urlBase}>
  <EncartScore {nombreDeQuestions} {nombreDeBonnesRéponses} {réponses} {résumé} {urlBase} />
</RésultatMiniTest>

{#if mode !== 'autonome'}
  <div class="dsfr-container">
    <PartageTest
      cheminPartagé="/reflexes-cyber-en-ligne/parcours"
      sujetMail="Comment réagirez-vous en cas de cyberattaque&#8239;?"
      typeDeRetour="reflexes-cyber"
    />
  </div>
{/if}
