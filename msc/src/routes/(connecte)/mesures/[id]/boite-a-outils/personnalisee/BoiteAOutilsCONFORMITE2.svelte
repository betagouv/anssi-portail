<script lang="ts">
  import ÉtapeProcédure from '../EtapeProcedure.svelte';
  import ÉtapesProcédure from '../EtapesProcedure.svelte';
  import NoteProcedure from '../NoteProcedure.svelte';
  import OutilPlanDActionDeConformité from './outils/OutilPlanDActionDeConformite.svelte';
</script>

<div>
  <h2>Plan d’action de conformité</h2>
  <NoteProcedure />

  <ÉtapesProcédure>
    <ÉtapeProcédure titre="Construire le tableau d’action">
      <p class="texte-standard-md">
        Reprenez les écarts identifiés lors de votre analyse de conformité&nbsp;: chacun devient une ligne du plan
        d’action.
      </p>
      <OutilPlanDActionDeConformité />
    </ÉtapeProcédure>

    <ÉtapeProcédure titre="Renseignez le plan d’action">
      <p class="texte-standard-md">Pour chaque écart, complétez une ligne&nbsp;:</p>
      <ul>
        <li><strong>Écart</strong>&nbsp;: l’écart constaté&#8239;;</li>
        <li><strong>Action</strong>&nbsp;: l’action corrective à mener&#8239;;</li>
        <li><strong>Responsable</strong>&nbsp;: la personne nommée&#8239;;</li>
        <li><strong>Échéance</strong>&nbsp;: la date cible&#8239;;</li>
        <li><strong>Statut</strong>&nbsp;: À faire, En cours ou Fait&#8239;;</li>
        <li><strong>Preuve</strong>&nbsp;: la preuve de réalisation.</li>
      </ul>
    </ÉtapeProcédure>

    <ÉtapeProcédure titre="Prioriser les actions">
      <p class="texte-standard-md">Commencez par les écarts à plus fort impact ou les plus rapides à résoudre.</p>
    </ÉtapeProcédure>

    <ÉtapeProcédure titre="Organiser un point de suivi régulier en direction (mensuel ou trimestriel)">
      <p class="texte-standard-md">
        Appuyez-vous sur le tableau de bord d’avancement pour vérifier que les actions se concrétisent, et relancer
        celles qui sont en retard.
      </p>
    </ÉtapeProcédure>

    <ÉtapeProcédure titre="Mettre à jour le tableau et conserver les preuves de clôture">
      <p class="texte-standard-md">
        Mettez à jour le tableau au fil de l’eau, et gardez les preuves de clôture&nbsp;: capture d’écran, procédure
        publiée, formation tenue, etc.
      </p>
    </ÉtapeProcédure>
  </ÉtapesProcédure>
</div>

<style lang="scss">
  ul {
    list-style-type: disc;
    padding-left: 1.5rem;
  }
</style>
