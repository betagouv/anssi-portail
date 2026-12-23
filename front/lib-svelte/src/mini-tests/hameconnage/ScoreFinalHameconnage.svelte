<script lang="ts">
  import EncartScore from '@mini-tests/resultat-mini-test/EncartScore.svelte';
  import RésultatMiniTest from '@mini-tests/resultat-mini-test/ResultatMiniTest.svelte';
  import EnteteAutonome from '@ui/EnteteAutonome.svelte';

  import PartageTest from '../PartageTest.svelte';
  import { nombreDeBonnesRéponses, nombreDeQuestions, réponses } from './hameconnage.store';

  type Props = {
    urlBase?: string;
    mode?: 'autonome';
  };

  const { urlBase = '', mode }: Props = $props();

  const résumé = $derived.by(() => {
    const nombreDErreurs = $nombreDeQuestions - $nombreDeBonnesRéponses;
    switch (nombreDErreurs) {
      case 0:
        return '🛡️ Vigilance exemplaire\u00a0!';
      case 1:
      case 2:
        return '👍 Bon niveau de vigilance';
      case 3:
        return '⚠️ Vigilance à améliorer';
      default:
        return '🎯 À risque\u00a0: entraînez-vous\u00a0!';
    }
  });
</script>

{#if mode === 'autonome'}
  <div class="dsfr-container">
    <EnteteAutonome {urlBase} />
  </div>
{/if}

<RésultatMiniTest titrePage="Résultat du test de hameçonnage" promotionParcours="allégé" {mode} {urlBase}>
  <EncartScore
    nombreDeQuestions={$nombreDeQuestions}
    nombreDeBonnesRéponses={$nombreDeBonnesRéponses}
    réponses={$réponses}
    {résumé}
    {urlBase}
  />
</RésultatMiniTest>

{#if mode !== 'autonome'}
  <div class="dsfr-container">
    <PartageTest
      cheminPartagé="/hameconnage/test"
      sujetMail="Hameçonnage&nbsp;: saurez-vous déjouer les mails piégés&#8239;?"
      typeDeRetour="hameconnage"
    />
  </div>
{/if}
