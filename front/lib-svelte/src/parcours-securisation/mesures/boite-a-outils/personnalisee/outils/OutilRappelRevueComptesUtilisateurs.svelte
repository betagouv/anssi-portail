<script lang="ts">
  import OutilTelechargement from './patrons/OutilTelechargement.svelte';

  const identifiant = 'rappel-revue-comptes-utilisateurs.ics';
</script>

<OutilTelechargement
  href={`/api/outils/${identifiant}`}
  {identifiant}
  taille="1,6 Ko"
  titre="Téléchargez un rappel annuel"
  typeFichier="ICS"
  description="Un rappel à ajouter à votre agenda pour renouveler la revue de vos comptes chaque année."
/>
