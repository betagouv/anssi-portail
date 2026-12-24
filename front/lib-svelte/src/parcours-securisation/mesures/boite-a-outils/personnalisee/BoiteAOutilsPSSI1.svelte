<script lang="ts">
  import ÉtapeProcédure from '../EtapeProcedure.svelte';
  import ÉtapesProcédure from '../EtapesProcedure.svelte';
  import OutilGénérateurPssi from './outils/OutilGenerateurPssi.svelte';
</script>

<div>
  <h2>Rédigez votre PSSI pas à pas</h2>

  <ÉtapesProcédure>
    <ÉtapeProcédure titre="Réunissez les bonnes personnes">
      <p class="texte-standard-md">
        Rédigez votre PSSI avec le dirigeant, le responsable informatique (ou votre prestataire) et, si possible, un
        représentant des métiers. La PSSI engage toute l’organisation, pas seulement l’informatique.
      </p>
    </ÉtapeProcédure>

    <ÉtapeProcédure titre="Rédigez votre PSSI avec notre générateur">
      <p class="texte-standard-md">Le générateur vous guide en 5 étapes&nbsp;:</p>
      <ul>
        <li>périmètre de la PSSI&#8239;;</li>
        <li>gouvernance, rôles et responsabilités&#8239;;</li>
        <li>orientations et objectifs stratégiques&#8239;;</li>
        <li>exigences sectorielles et documents associés&#8239;;</li>
        <li>approbation, diffusion et revue.</li>
      </ul>
      <p class="texte-standard-md">
        Il reprend les informations de votre profil et vous propose des formulations à adapter&nbsp;: rôles, engagements
        du dirigeant, règles de sécurité par thème (sauvegardes, accès, comptes, chiffrement, mises à jour,
        sensibilisation, incidents, prestataires). Votre saisie est enregistrée dans votre navigateur&nbsp;: vous pouvez
        vous arrêter et reprendre plus tard.
      </p>
      <p class="texte-standard-md explication">
        Utilisez notre générateur de PSSI&nbsp;: vous obtenez un document Word prêt à faire signer, à compléter aux
        endroits signalés.
      </p>
      <OutilGénérateurPssi />
    </ÉtapeProcédure>

    <ÉtapeProcédure titre="Complétez le document et faites-le signer">
      <p class="texte-standard-md">
        Complétez les passages qui restent à préciser, signalés en orange dans le document, puis faites approuver et
        signer la PSSI par le dirigeant exécutif. Sans cette signature, la sécurité reste perçue comme l’affaire de
        l’informatique.
      </p>
    </ÉtapeProcédure>

    <ÉtapeProcédure titre="Diffusez-la et prévoyez sa revue">
      <p class="texte-standard-md">
        Diffusez la PSSI à toutes les personnes concernées, collaborateurs et prestataires. Revoyez-la au moins une fois
        par an, et après tout changement important&nbsp;: incident, réorganisation, nouveau prestataire.
      </p>
    </ÉtapeProcédure>
  </ÉtapesProcédure>
</div>

<style lang="scss">
  .explication {
    font-style: italic;
    margin-block-end: 1.5rem;
  }

  ul {
    list-style-type: disc;
    padding-left: 1.5rem;
    margin-block: 1.5rem;
  }
</style>
