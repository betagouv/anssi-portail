<script lang="ts">
  import { onMount } from 'svelte';

  import BadgeOrganisationsAccompagnées from '@demande-aide-mon-aide-cyber/BadgeOrganisationsAccompagnees.svelte';
  import Lien from '@ui/Lien.svelte';
  import Popover from '@ui/Popover.svelte';

  let hrefCTA = $state('/parcours-complet');

  onMount(() => {
    const pageSource = `${window.location.pathname}-encart-lien-vers-parcours-complet`;
    hrefCTA = `/parcours-complet?pageSource=${pageSource}`;
  });
</script>

<Popover>
  <BadgeOrganisationsAccompagnées />
  <h2 class="fr-h3">Renforcez gratuitement la cyber&shy;sécurité de votre organisation</h2>

  <ul>
    <li>58 mesures pour vous protéger des 5 risques cyber les plus courants.</li>
    <li>Basées sur le Référentiel Cyber France (ReCyF).</li>
    <li>Accompagnées d'explications pédagogiques et d’outils prêts à l’emploi.</li>
    <li>Évaluez votre progression et partagez vos résultats.</li>
  </ul>

  {#snippet actions()}
    <Lien
      apparence="bouton"
      etire
      type="primaire"
      libelle="Je commence à sécuriser"
      icone="arrow-right-circle-line"
      iconeADroite
      href={hrefCTA}
    ></Lien>
    <Lien
      apparence="bouton"
      etire
      type="tertiaire-sans-bordure"
      libelle="En savoir plus"
      href="/parcours-securisation-complet"
    ></Lien>
  {/snippet}
</Popover>

<style lang="scss">
  h2 {
    margin: 0.5rem 0 1rem;
  }

  ul {
    margin-top: 0;
    padding-left: 0;
    list-style: none;

    li {
      position: relative;
      padding-left: 1.5rem;

      &:not(:last-child) {
        margin-bottom: 1rem;
      }

      &::before {
        position: absolute;
        left: 0;
      }

      &:nth-child(1)::before {
        content: '🛡️';
      }

      &:nth-child(2)::before {
        content: '✅';
      }

      &:nth-child(3)::before {
        content: '⚙️';
      }

      &:nth-child(4)::before {
        content: '📈';
      }
    }
  }
</style>
