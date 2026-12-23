<script lang="ts">
  import EncartScore from '@mini-tests/resultat-mini-test/EncartScore.svelte';
  import RésultatMiniTest from '@mini-tests/resultat-mini-test/ResultatMiniTest.svelte';
  import EnteteAutonome from '@ui/EnteteAutonome.svelte';

  import PartageTest from '../../PartageTest.svelte';

  type Props = {
    réponses: boolean[];
    urlBase?: string;
    mode?: 'autonome';
  };

  const { réponses, urlBase = '', mode }: Props = $props();

  const nombreDeQuestions = $derived(réponses.length);
  const nombreDeBonnesRéponses = $derived(réponses.filter((r) => r).length);
  const résumé = $derived.by(() => {
    const nombreDErreurs = nombreDeQuestions - nombreDeBonnesRéponses;
    switch (nombreDErreurs) {
      case 0:
        return 'Bravo, bien joué\u00a0!';
      case 1:
      case 2:
        return 'Solide, mais quelques angles morts.';
      case 3:
        return 'Certains risques sont encore mal connus.';
      default:
        return 'Quelques fondamentaux sont à revoir.';
    }
  });
</script>

{#if mode === 'autonome'}
  <div class="dsfr-container">
    <EnteteAutonome {urlBase} />
  </div>
{/if}

<RésultatMiniTest titrePage="Résultat du test Vrai / faux" promotionParcours="allégé" {mode} {urlBase}>
  <EncartScore {nombreDeQuestions} {nombreDeBonnesRéponses} {réponses} {résumé} {urlBase} />
</RésultatMiniTest>

{#if mode !== 'autonome'}
  <div class="dsfr-container">
    <PartageTest
      cheminPartagé="/vrai-faux/quiz"
      sujetMail="Cyber­attaques&nbsp;: saurez-vous démêler le vrai du faux&#8239;?"
      typeDeRetour="vrai-faux"
    />
  </div>
{/if}
