<script lang="ts">
  import BoutonPartageBadgeCyberdepart from '$msc/parcours-securisation/module-cyberdepart/BoutonPartageBadgeCyberdepart.svelte';
  import Bouton from '$msc/ui/Bouton.svelte';
  import CanonÀConfetti from '$msc/ui/CanonAConfetti.svelte';
  import Modale from '$msc/ui/Modale.svelte';

  import { afficheBadgeCyberdépart } from '@plateforme/environnement';

  type Props = {
    estOuverte: boolean;
    surFermeture?: () => void;
  };

  let { estOuverte = $bindable(), surFermeture }: Props = $props();
  const sujet = afficheBadgeCyberdépart ? 'Ce badge' : 'Cette étape';
</script>

<Modale bind:estOuverte {surFermeture} titre="🎉 Bravo, vous avez pris votre Cyberdépart">
  <div class="corps">
    <img
      src="/assets/images/parcours-securisation/visuel-cyberdepart.svg"
      width="560"
      height="320"
      alt="Visuel Cyberdépart"
    />
    <p class="texte-standard-md">
      {sujet} témoigne de l’engagement de votre organisation dans une démarche de sécurisation, au travers de premières actions
      mises en place pour réduire les risques cyber les plus fréquents.
    </p>
  </div>
  {#snippet actions()}
    <BoutonPartageBadgeCyberdepart typeDuBouton="primaire" />
    <Bouton
      libelle="Continuer ma progression"
      type="secondaire"
      surClic={() => {
        estOuverte = false;
        surFermeture?.();
      }}
    />
  {/snippet}
</Modale>

<CanonÀConfetti lectureAutomatique={estOuverte} />

<style lang="scss">
  .corps {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;

    img {
      margin-top: 1.5rem;
      align-self: center;
    }

    p {
      text-align: center;
    }
  }
</style>
