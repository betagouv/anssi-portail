<script lang="ts">
  import ÉtapeProcédure from '../EtapeProcedure.svelte';
  import ÉtapesProcédure from '../EtapesProcedure.svelte';
  import NoteProcedure from '../NoteProcedure.svelte';
  import OutilModèleRevueComptesUtilisateurs from './outils/OutilModeleRevueComptesUtilisateurs.svelte';
  import OutilRappelRevueComptesUtilisateurs from './outils/OutilRappelRevueComptesUtilisateurs.svelte';
</script>

<div>
  <h2>Effectuez une revue des comptes a minima annuellement</h2>
  <NoteProcedure />

  <ÉtapesProcédure>
    <ÉtapeProcédure titre="Répertoriez les comptes existants.">
      <p class="texte-standard-md avec-outil">
        Exportez la liste des comptes utilisateurs de vos différents systèmes&nbsp;: annuaire d’entreprise, applications
        métiers, systèmes critiques, etc.
      </p>
    </ÉtapeProcédure>

    <ÉtapeProcédure titre="Vérifiez chaque compte.">
      <p class="texte-standard-md">Pour chaque compte, vérifier&nbsp;:</p>
      <ul>
        <li>l’existence d'un utilisateur ou d'un processus rattaché&#8239;;</li>
        <li>le rattachement nominatif (sauf comptes de service justifiés)&#8239;;</li>
        <li>la dernière connexion (les comptes inactifs depuis longtemps doivent être désactivés)&#8239;;</li>
        <li>le statut RH (toujours en poste ou parti)&#8239;;</li>
        <li>la cohérence avec la mission actuelle.</li>
      </ul>
    </ÉtapeProcédure>

    <ÉtapeProcédure titre="Faites valider les comptes par les responsables métiers.">
      <p class="texte-standard-md">Demandez-leur de confirmer que les comptes sont toujours nécessaires.</p>
    </ÉtapeProcédure>

    <ÉtapeProcédure titre="Désactiver / supprimer les comptes inutiles ou non justifiés.">
      <p class="texte-standard-md">
        Supprimez les comptes qui ne sont plus nécessaires et désactivez ceux qui sont inactifs ou dont l'utilité doit
        être vérifiée.
      </p>
    </ÉtapeProcédure>

    <ÉtapeProcédure titre="Conservez une trace de votre revue.">
      <p class="texte-standard-md">
        Garder une trace de votre travail&nbsp;: date, périmètre, participants, anomalies relevées, actions correctives.
      </p>
      <p class="texte-detail-sm explication">Pour vous aider, utilisez notre modèle de compte rendu prêt à remplir.</p>
      <OutilModèleRevueComptesUtilisateurs />
      <p class="texte-standard-md rappel">Programmez dès maintenant la prochaine revue, dans un an.</p>
      <OutilRappelRevueComptesUtilisateurs />
    </ÉtapeProcédure>
  </ÉtapesProcédure>
</div>

<style lang="scss">
  .explication {
    font-style: italic;
  }

  .rappel {
    margin-top: 1.5rem;
  }

  ul {
    list-style-type: disc;
    padding-left: 1.5rem;
  }
</style>
