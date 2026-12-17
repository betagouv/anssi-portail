<script lang="ts">
  import IllustrationAnimee from '@accueil/animation/IllustrationAnimee.svelte';

  import IllustrationAnimeeCyberdepart from './animation/IllustrationAnimeeCyberdepart.svelte';
  import EncartParcours from './EncartParcours.svelte';

  const avantages = [
    '⚡️ Rapides à mettre en place',
    '💡 Pédagogique : on vulgarise la cyber pour vous',
    '⚙️ Pratico-pratique : des outils pour vous aider',
    '✅ Validez votre Cyberdépart',
  ];
</script>

<EncartParcours variante="cyberdepart" {avantages} titre="Votre cyber&shy;sécurité décolle en 12 mesures&#8239;!">
  {#snippet visuel()}
    <IllustrationAnimee
      scènes={[IllustrationAnimeeCyberdepart]}
      étiquette="Une carte confirme la vérification de votre organisation, puis un tracé mène à l'icône de départ."
    />
  {/snippet}
</EncartParcours>
