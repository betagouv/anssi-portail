<script lang="ts">
  import HerosRiche from '$msc/ui/HerosRiche.svelte';
  import Lien from '$msc/ui/Lien.svelte';

  import IllustrationHerosHameconnage from './animation/IllustrationHerosHameconnage.svelte';
</script>

<div id="mini-test-hameconnage">
  <HerosRiche
    propriétésFilAriane={{
      feuille: 'Hameçonnage&nbsp;: saurez-vous distinguer le mail légitime du faux&nbsp;?',
      parents: [{ nom: 'Faire le test !', lien: '/faire-le-test' }],
    }}
    description="Des tentatives d'hameçonnage / phishing peuvent tromper la vigilance des équipes et conduire à des vols de données ou encore à l'installation de logiciels malveillants. S'entraîner à les reconnaître permet de se protéger. Faites le test&#8239;!"
    variante="cafe-creme"
    class="avec-image-fond"
    badges={[{ label: '⏱️ 6 minutes', accent: 'green-bourgeon' }]}
    tailleBadges="md"
  >
    {#snippet titreHtml()}
      Hame&shy;çonnage&nbsp;: saurez-vous distinguer le mail légitime du faux&#8239;?
    {/snippet}
    {#snippet illustration()}
      <figure class="illustration">
        <IllustrationHerosHameconnage />
      </figure>
    {/snippet}

    {#snippet actions()}
      <Lien apparence="bouton" libelle="Démarrer le test" taille="lg" href="/hameconnage/test" />
    {/snippet}
  </HerosRiche>
</div>

<style lang="scss">
  .illustration {
    margin: 0 auto;
    width: 100%;
  }
</style>
