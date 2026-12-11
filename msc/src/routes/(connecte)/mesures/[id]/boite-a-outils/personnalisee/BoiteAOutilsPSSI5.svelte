<script lang="ts">
  import ÉtapeProcédure from '../EtapeProcedure.svelte';
  import ÉtapesProcédure from '../EtapesProcedure.svelte';
  import NoteProcedure from '../NoteProcedure.svelte';
  import OutilRappelRevuePolitiquesDeSécurité from './outils/OutilRappelRevuePolitiquesDeSecurite.svelte';
</script>

<div>
  <h2>Revue annuelle des politiques et procédures</h2>
  <NoteProcedure />

  <ÉtapesProcédure>
    <ÉtapeProcédure titre="Constituez le registre de vos documents.">
      <p class="texte-standard-md">
        PSSI, charte informatique, politique de chiffrement, politique de gestion des comptes, politique de sauvegarde,
        procédure de gestion d’incident, etc.
      </p>
    </ÉtapeProcédure>

    <ÉtapeProcédure titre="Pour chaque document, notez les informations clés.">
      <p class="texte-standard-md">Date de création, date de dernière revue, propriétaire et prochaine échéance.</p>
    </ÉtapeProcédure>

    <ÉtapeProcédure titre="Fixez une date de revue annuelle.">
      <p class="texte-standard-md">Bloquez une date chaque année, par exemple en lien avec la clôture comptable.</p>
      <OutilRappelRevuePolitiquesDeSécurité />
    </ÉtapeProcédure>

    <ÉtapeProcédure titre="Lors de la revue, vérifiez chaque document.">
      <ul>
        <li>Les références internes (noms, rôles, prestataires) sont-elles toujours à jour&#8239;?</li>
        <li>Les évolutions réglementaires de l’année sont-elles prises en compte&#8239;?</li>
        <li>Les évolutions du système d’information (nouveaux outils, nouveaux sites) sont-elles reflétées&#8239;?</li>
        <li>Décidez&nbsp;: reconduire en l’état, mettre à jour à la marge, ou refondre.</li>
      </ul>
    </ÉtapeProcédure>

    <ÉtapeProcédure titre="Faites revalider et rediffusez.">
      <p class="texte-standard-md">Faites revalider les documents modifiés par le dirigeant et rediffusez-les.</p>
    </ÉtapeProcédure>

    <ÉtapeProcédure titre="Tracez la revue.">
      <p class="texte-standard-md">Date, participants, décisions.</p>
    </ÉtapeProcédure>
  </ÉtapesProcédure>
</div>

<style lang="scss">
  ul {
    list-style-type: disc;
    padding-left: 1.5rem;
  }
</style>
