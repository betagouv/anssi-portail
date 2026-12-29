<script lang="ts">
  import CentreAide from '@lab-anssi/ui-kit/composants/CentreAide.svelte';

  const liens = [
    {
      texte: '💬 Nous contacter par chat',
      href: 'https://aide.messervices.cyber.gouv.fr/fr/?chat=ouvert',
    },
    {
      texte: '🙌 Consulter la F.A.Q.',
      href: 'https://aide.messervices.cyber.gouv.fr/fr/',
    },
  ];
</script>

<CentreAide nomService="MesServicesCyber" {liens} />
