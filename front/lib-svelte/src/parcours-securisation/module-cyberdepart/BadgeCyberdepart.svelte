<script lang="ts">
  import { afficheBadgeCyberdépart } from '@plateforme/environnement';

  import BoutonPartageBadgeCyberdépart from './BoutonPartageBadgeCyberdepart.svelte';
  import BoutonTelechargementVisuels from './BoutonTelechargementVisuels.svelte';

  type Props = {
    niveauTitre: 2 | 3;
  };

  const { niveauTitre }: Props = $props();

  const titre = afficheBadgeCyberdépart ? 'Badge Cyberdépart' : 'Vous avez validé votre Cyberdépart\u00a0!';
  const description = afficheBadgeCyberdépart
    ? `Ce badge témoigne de l’engagement de votre organisation dans une première démarche de sécurisation. Il valorise les
      premières actions mises en place pour réduire les risques cyber les plus fréquents.`
    : `Cette étape témoigne de l’engagement de votre organisation dans une première démarche de sécurisation. Elle valorise les
      premières actions mises en place pour réduire les risques cyber les plus fréquents.`;
</script>

<div class="badge">
  <div>
    <img src="/assets/images/parcours-securisation/visuel-cyberdepart.svg" width="391" height="220" alt={titre} />
  </div>
  <div class="explications">
    <svelte:element this={`h${niveauTitre}`} class="fr-h6">{titre}</svelte:element>
    <p class="texte-standard-md">
      {description}
    </p>
    <div class="actions">
      <div class="action-partage">
        <BoutonPartageBadgeCyberdépart typeDuBouton="secondaire" />
      </div>
      <BoutonTelechargementVisuels />
    </div>
  </div>
</div>

<style lang="scss">
  @use '../../../../assets/styles/responsive' as *;
  .badge {
    display: flex;
    flex-direction: column;
    border: 1px solid var(--border-default-grey);
    @include a-partir-de(md) {
      flex-direction: row;
    }
    .explications {
      display: flex;
      flex-direction: column;
      padding: 1.5rem;
    }

    img {
      width: 100%;
      justify-self: center;
      height: 230px;
      object-fit: cover;

      @include a-partir-de(md) {
        height: 100%;
        width: 391px;
      }
    }

    .fr-h6 {
      margin-bottom: 1rem;
    }

    .actions {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      flex-wrap: wrap;

      @include a-partir-de(md) {
        flex-direction: row;
      }

      .action-partage {
        display: flex;
      }
    }
  }
</style>
