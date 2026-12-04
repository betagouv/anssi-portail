<script lang="ts">
  import OutilTelechargement from './patrons/OutilTelechargement.svelte';

  const identifiant = 'rappel-revue-politiques-de-securite.ics';
</script>

<OutilTelechargement
  href={`/api/outils/${identifiant}`}
  {identifiant}
  taille="1,5 Ko"
  titre="Téléchargez un rappel annuel"
  typeFichier="ICS"
  description="Un rappel à ajouter à votre agenda pour faire la revue de vos politiques et procédures chaque année."
/>
