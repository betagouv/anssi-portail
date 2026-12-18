<script lang="ts">
  import { DonneesStructurees } from '@plateforme/donneesStructurees';
  import { référence } from '@seo/donneesStructurees';
  import Alerte from '@ui/Alerte.svelte';
  import CanonAConfetti from '@ui/CanonAConfetti.svelte';
  import EnteteAutonome from '@ui/EnteteAutonome.svelte';
  import { fabriqueFilAriane } from '@ui/filAriane';
  import FilAriane from '@ui/FilAriane.svelte';

  import BoiteMail from './BoiteMail.svelte';
  import { mailOuvert, nAPasEncoreRépondu, scoreFinalAffiché } from './hameconnage.store';
  import Mail from './Mail.svelte';
  import PanneauActionsMail from './PanneauActionsMail.svelte';
  import PanneauLateral from './PanneauLateral.svelte';
  import ScoreFinalHameconnage from './ScoreFinalHameconnage.svelte';

  const réponseUtilisateur = $derived($mailOuvert?.réponseUtilisateur);
  let { urlBase = '', mode: modeWebc }: { urlBase?: string; mode?: 'autonome' } = $props();
  const classeAvecRéponseUtilisateur = $derived(réponseUtilisateur ? `${réponseUtilisateur}-reponse` : '');
  let élémentTitre: HTMLElement | undefined = $state();

  $effect(() => {
    $mailOuvert;
    if (!élémentTitre) return;
    élémentTitre.scrollIntoView({ behavior: 'smooth' });
  });
  const propriétésFilAriane = {
    feuille: 'Hameçonnage : saurez-vous distinguer le mail légitime du faux&nbsp;?',
    parents: [{ nom: 'Faire le test !', lien: '/faire-le-test' }],
  };
</script>

<DonneesStructurees
  définit={({ url }) => ({
    type: 'WebPage',
    filAriane: propriétésFilAriane,
    entitéPrincipale: référence(url, 'mainentity', '/hameconnage'),
  })}
/>

{#if modeWebc !== 'autonome'}
  <dsfr-container class={$scoreFinalAffiché ? 'score-final' : classeAvecRéponseUtilisateur}>
    <FilAriane segments={fabriqueFilAriane(propriétésFilAriane)} />
  </dsfr-container>
{/if}

{#if $scoreFinalAffiché}
  <ScoreFinalHameconnage {urlBase} mode={modeWebc} />
{:else}
  <dsfr-container class={['zone-test', classeAvecRéponseUtilisateur, $mailOuvert ? 'mail-ouvert' : '']}>
    {#if modeWebc === 'autonome'}
      <EnteteAutonome {urlBase} />
    {/if}
    <h1 class="fr-h6" bind:this={élémentTitre}>
      Hameçonnage&nbsp;: saurez-vous distinguer le mail légitime du faux&#8239;?
    </h1>
    {#if $mailOuvert}
      {#if $nAPasEncoreRépondu}
        <div class="note-informative">
          <Alerte type="information" estRejetable taille="md" titre="Astuce sur mobile et tablette">
            Maintenez votre doigt quelques instants sur le lien pour vérifier la redirection. Une astuce à garder pour
            vos e-mails et messages du quotidien.
          </Alerte>
        </div>
      {/if}
    {:else}
      <p class="texte-standard-md">
        Ouvrez les 9 emails de la boîte de réception. Pour chacun, indiquez s’il est légitime ou s’il s’agit d’une
        tentative d’hameçonnage.
      </p>
    {/if}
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
      padding-bottom: 3rem;
      @include a-partir-de(md) {
        padding-bottom: 4.5rem;
      }
      &.mail-ouvert {
        padding-bottom: 1.5rem;
      }

      h1,
      p {
        margin-bottom: 1.5rem;

        @include a-partir-de(lg) {
          margin-bottom: 2rem;
        }
      }

      .note-informative {
        margin-bottom: 1.5rem;
        @include a-partir-de(lg) {
          display: none;
        }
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
    display: flex;
    gap: 1.5rem;
    flex-direction: column;

    @include a-partir-de(lg) {
      flex-direction: row-reverse;
      align-items: flex-start;
    }
  }

  h1 {
    margin-bottom: 1rem;
    @include a-partir-de(lg) {
      margin-bottom: 2.5rem;
    }
  }
</style>
