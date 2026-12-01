<script lang="ts">
  import CanonAConfetti from '@ui/CanonAConfetti.svelte';
  import EnteteAutonome from '@ui/EnteteAutonome.svelte';
  import { fabriqueFilAriane } from '@ui/filAriane';
  import FilAriane from '@ui/FilAriane.svelte';

  import BoiteMail from './BoiteMail.svelte';
  import { mailOuvert, scoreFinalAffiché } from './hameconnage.store';
  import Mail from './Mail.svelte';
  import PanneauActionsMail from './PanneauActionsMail.svelte';
  import PanneauLateral from './PanneauLateral.svelte';
  import ScoreFinalHameconnage from './ScoreFinalHameconnage.svelte';

  const réponseUtilisateur = $derived($mailOuvert?.réponseUtilisateur);
  let { urlBase = '', mode: modeWebc }: { urlBase?: string; mode?: 'autonome' } = $props();
</script>

{#if modeWebc !== 'autonome'}
  <dsfr-container class={$scoreFinalAffiché ? 'score-final' : `${réponseUtilisateur}-reponse`}>
    <FilAriane
      segments={fabriqueFilAriane({
        feuille: 'Hameçonnage : saurez-vous distinguer le mail légitime du faux&nbsp;?',
        parents: [{ nom: 'Faire le test !', lien: '/faire-le-test' }],
      })}
    />
  </dsfr-container>
{/if}

{#if $scoreFinalAffiché}
  <ScoreFinalHameconnage {urlBase} mode={modeWebc} />
{:else}
  <dsfr-container class={['zone-test', `${réponseUtilisateur}-reponse`]}>
    {#if modeWebc === 'autonome'}
      <EnteteAutonome {urlBase} />
    {/if}
    <h1 class="fr-h6">Hameçonnage&nbsp;: saurez-vous distinguer le mail légitime du faux&#8239;?</h1>
    <p class="texte-standard-md">
      Ouvrez les 9 emails de la boîte de réception. Pour chacun, indiquez s’il est légitime ou s’il s’agit d’une
      tentative de hameçonnage.
    </p>
    <div class="conteneur">
      <PanneauLateral {urlBase} />
      {#if $mailOuvert}
        <Mail {urlBase} />
        <PanneauActionsMail mode="mobile" {urlBase} />
      {:else}
        <BoiteMail {urlBase} />
      {/if}
    </div>
  </dsfr-container>
  {#if réponseUtilisateur === 'bonne'}
    <CanonAConfetti lectureAutomatique={true} />
  {/if}
{/if}

<style lang="scss">
  @use '../../../../assets/styles/responsive' as *;
  @use '../../../../assets/styles/grille' as *;

  dsfr-container {
    background-color: var(--background-alt-blue-france);
    display: flex;
    flex-direction: column;

    &.zone-test {
      padding-bottom: 1.5rem;
      h1 {
        margin-bottom: 1.5rem;
      }
      p {
        margin-bottom: 2.5rem;
      }
    }

    &.bonne-reponse {
      background-color: var(--success-975-75);
    }

    &.mauvaise-reponse {
      background-color: var(--error-975-75);
    }

    &.score-final {
      background-color: var(--background-default-grey);
    }
  }

  .conteneur {
    @include a-partir-de(lg) {
      display: flex;
      flex-direction: row-reverse;
      align-items: flex-start;
      gap: 1.5rem;
    }
  }

  h1 {
    text-align: center;
    margin-bottom: 1rem;
    @include a-partir-de(sm) {
      text-align: left;
    }
    @include a-partir-de(lg) {
      margin-bottom: 2.5rem;
    }
  }
</style>
