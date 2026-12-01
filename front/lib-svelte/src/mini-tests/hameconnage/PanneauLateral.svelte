<script lang="ts">
  import { mailOuvert, tousLesMails } from './hameconnage.store';
  import PanneauActionsMail from './PanneauActionsMail.svelte';

  let { urlBase = '' }: { urlBase?: string } = $props();

  const nombreTotalMails = $derived($tousLesMails.length);
  const nombreTotalMailRépondu = $derived($tousLesMails.filter((mail) => mail.réponseUtilisateur).length);
</script>

<aside>
  <div class="carte-score panneau">
    <lab-anssi-icone nom="mail-open-line" taille="md"></lab-anssi-icone>
    <p class="texte-article-lg">{`Emails traités\u00a0: ${nombreTotalMailRépondu} sur ${nombreTotalMails}`}</p>
  </div>
  {#if $mailOuvert}
    <PanneauActionsMail mode="bureau" {urlBase} />
  {/if}
</aside>

<style lang="scss">
  @use '../../../../assets/styles/responsive' as *;
  @use '../../../../assets/styles/grille' as *;

  aside {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;

    @include a-partir-de(lg) {
      width: taille-pour-colonnes(4);
    }

    p {
      margin-bottom: 0;
      font-weight: 500;
    }

    .panneau {
      background-color: white;
      border: 1px solid var(--border-default-grey);
      padding: 1.5rem;
    }

    .carte-score {
      display: flex;
      gap: 0.75rem;
      p {
        color: var(--text-label-grey);
      }

      lab-anssi-icone {
        color: var(--artwork-major-blue-france);
      }
    }
  }
</style>
