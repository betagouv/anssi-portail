<script lang="ts">
  import OutilTéléchargement from './patrons/OutilTelechargement.svelte';

  const identifiant = 'plan-daction-de-conformite.xlsx';
</script>

<OutilTéléchargement
  href={`/api/outils/${identifiant}`}
  {identifiant}
  taille="48 Ko"
  titre="Téléchargez le modèle de plan d’action"
  typeFichier="XLSX"
  description="Un tableau prêt à remplir pour suivre la correction de vos écarts, avec un tableau de bord qui affiche l’avancement en un coup d’œil."
/>
