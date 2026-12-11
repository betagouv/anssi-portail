<script lang="ts">
  import OutilTelechargement from './patrons/OutilTelechargement.svelte';

  const identifiant = 'rappel-mise-a-jour-cartographie.ics';
</script>

<OutilTelechargement
  href={`/api/outils/${identifiant}`}
  {identifiant}
  taille="1,4 Ko"
  titre="Téléchargez un rappel annuel"
  typeFichier="ICS"
  description="Un rappel à ajouter à votre agenda pour vérifier votre cartographie chaque année."
/>
