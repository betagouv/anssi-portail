<script lang="ts">
  import { onMount } from 'svelte';

  import { afficheBadgeCyberdépart } from '@plateforme/environnement';
  import BadgeOrganisationsAccompagnées from '@demande-aide-mon-aide-cyber/BadgeOrganisationsAccompagnees.svelte';
  import Icone from '@ui/Icone.svelte';
  import Lien from '@ui/Lien.svelte';
  import Popover from '@ui/Popover.svelte';

  let hrefCTA = $state('/modules/1');

  onMount(() => {
    const pageSource = `${window.location.pathname}-encart-lien-vers-parcours-cyberdepart`;
    hrefCTA = `/modules/1?pageSource=${pageSource}`;
  });

  const libelléParcours = afficheBadgeCyberdépart ? 'Décrochez votre badge Cyberdépart' : 'Validez votre Cyberdépart';
</script>

<Popover>
  <BadgeOrganisationsAccompagnées />
  <h3>12 mesures simples pour protéger votre organisation contre les cyber&shy;attaques</h3>

  <ul>
    <li><strong>Rapide</strong> à mettre en place</li>
    <li><strong>Pédagogique&nbsp;:</strong> on vulgarise la cyber pour vous</li>
    <li><strong>Pratico-pratique&nbsp;:</strong> des outils pour vous aider</li>
    <li><strong>{libelléParcours}</strong></li>
  </ul>
  <div class="appât">
    <span class="icone"><Icone nom="success-line" taille="sm" /></span>
    <strong class="texte-detail-sm">
      Réflexes Cyber vous aide à prendre en compte l’une des 12 mesures de notre programme d’accompagnement gratuit.
    </strong>
  </div>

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
    <Lien apparence="bouton" etire type="tertiaire-sans-bordure" libelle="En savoir plus" href="/parcours-cyberdepart"
    ></Lien>
  {/snippet}
</Popover>

<style lang="scss">
  h3 {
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
        content: '⚡';
      }

      &:nth-child(2)::before {
        content: '💡';
      }

      &:nth-child(3)::before {
        content: '✅';
      }

      &:nth-child(4)::before {
        content: '🏆';
      }
    }
  }

  .appât {
    display: flex;
    align-items: flex-start;
    gap: 0.5rem;
    padding: 0.75rem 1rem;
    margin-bottom: 0.5rem;
    background-color: var(--background-contrast-yellow-moutarde);
    color: var(--text-label-grey);

    .icone {
      flex-shrink: 0;
      margin-top: 0.25rem;
      line-height: 1;
    }

    strong {
      margin-bottom: 0;
    }
  }
</style>
