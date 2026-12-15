<script lang="ts">
  import Lien from '@ui/Lien.svelte';

  import EtapeProcedure from '../EtapeProcedure.svelte';
  import EtapesProcedure from '../EtapesProcedure.svelte';
  import OutilRappelTestRestaurationSauvegardes from './outils/OutilRappelTestRestaurationSauvegardes.svelte';
</script>

<div>
  <h2>Test des sauvegardes</h2>
  <h3 class="fr-h6">Étapes générales</h3>

  <EtapesProcedure>
    <EtapeProcedure>
      <strong>Définir l'inventaire à tester&nbsp;:</strong> pour chaque système, vérifier au moins une fois par an la
      capacité à restaurer.
      <div class="rappel">
        <OutilRappelTestRestaurationSauvegardes />
      </div>
    </EtapeProcedure>

    <EtapeProcedure>
      <strong>Combiner plusieurs types de tests&nbsp;:</strong>
      <ul>
        <li>test ponctuel&nbsp;: restaurer un fichier ou un dossier au hasard, à la demande&#8239;;</li>
        <li>test partiel&nbsp;: restaurer une application complète sur un environnement de test&#8239;;</li>
        <li>
          test général&nbsp;: exercice de restauration complète d'un système, dans des conditions proches du réel.
        </li>
      </ul>
    </EtapeProcedure>

    <EtapeProcedure>
      <strong>Pour chaque test, mesurer&nbsp;:</strong>
      <ul>
        <li>le délai de restauration (temps réel)&#8239;;</li>
        <li>l'exhaustivité (toutes les données attendues sont-elles présentes&#8239;?)&#8239;;</li>
        <li>la cohérence applicative (le système restauré fonctionne-t-il&#8239;?).</li>
      </ul>
    </EtapeProcedure>

    <EtapeProcedure>
      Conserver une trace écrite des résultats (date, périmètre, succès / échec, actions correctives).
    </EtapeProcedure>

    <EtapeProcedure>
      <strong>Si des sauvegardes échouent ou sont incomplètes&nbsp;:</strong> corriger immédiatement et tester à nouveau.
    </EtapeProcedure>
  </EtapesProcedure>

  <div class="bloc-pour-aller-plus-loin">
    <h3 class="fr-h6 petit-titre">Pour aller plus loin</h3>
    <Lien
      href="https://messervices.cyber.gouv.fr/documents-guides/anssi_fondamentaux_sauvegarde_systemes_dinformation_v1.1.pdf"
      libelle="Guide ANSSI Sauvegarde des systèmes d'information – Les Fondamentaux"
    />
  </div>
</div>

<style lang="scss">
  .rappel {
    margin-top: 1rem;
  }

  .bloc-pour-aller-plus-loin {
    margin-bottom: 0.5rem;
  }

  .petit-titre {
    margin-bottom: 1rem;
  }

  ul {
    list-style-type: disc;
    padding-left: 1.5rem;
  }
</style>
