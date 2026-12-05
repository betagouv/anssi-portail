<script lang="ts">
  import OutilTelechargement from './patrons/OutilTelechargement.svelte';

  const identifiant = 'rappel-revue-droits-d-acces.ics';
</script>

<OutilTelechargement
  href={`/api/outils/${identifiant}`}
  {identifiant}
  taille="1,5 Ko"
  titre="Téléchargez un rappel annuel"
  typeFichier="ICS"
  description="Un rappel à ajouter à votre agenda pour renouveler la revue des droits d'accès chaque année."
/>
