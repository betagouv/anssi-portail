<script lang="ts">
  import { clic } from '@directives/actions.svelte';

  import type { MailHameçonnage } from './hameconnage';
  import { mailOuvert, tousLesMails } from './hameconnage.store';

  let { urlBase = '' }: { urlBase?: string } = $props();
  const dossierIcones = $derived(`${urlBase}/assets/icones`);

  const ouvreLeMail = (mail: MailHameçonnage) => ($mailOuvert = mail);
</script>

<div class="boite-mail">
  <div class="entete">
    <h2 class="fr-h3">Boîte de réception</h2>
  </div>
  <div class="mails">
    {#each $tousLesMails as mail (mail.id)}
      <button
        class="mail"
        class:lu={mail.réponseUtilisateur}
        class:non-lu={!mail.réponseUtilisateur}
        use:clic={() => ouvreLeMail(mail)}
      >
        <div class={['logo', mail.logo.couleurFond]}>
          <span class={mail.logo.couleurTexte}>
            {mail.logo.acronyme}
          </span>
        </div>
        <div class="description">
          <div class="entete">
            <span class="texte-standard-md expediteur">{mail.expediteur.nom}</span>
            <span class="texte-mention-xs heure">{mail.heuresMinutesRéception}</span>
          </div>
          <span class="texte-detail-sm objet">{mail.objet}</span>
        </div>
        {#if Boolean(mail.réponseUtilisateur)}
          <div class="infos">
            {#if mail.réponseUtilisateur === 'bonne'}
              <img src="{dossierIcones}/coche-verte.svg" alt="Bonne réponse" />
            {:else if mail.réponseUtilisateur === 'mauvaise'}
              <img src="{dossierIcones}/croix-rouge.svg" alt="Mauvaise réponse" />
            {/if}
          </div>
        {/if}
      </button>
    {/each}
  </div>
</div>

<style lang="scss">
  @use '../../../../assets/styles/responsive' as *;
  .boite-mail {
    background-color: white;
    box-shadow: 0 2px 6px 0 rgba(0, 0, 18, 0.16);
    display: flex;
    flex: 1;
    flex-direction: column;
    min-width: 0;

    > .entete {
      display: flex;
      padding: 1.5rem 1rem;

      @include a-partir-de(md) {
        padding: 2rem;
      }

      h2 {
        margin-bottom: 0;
        margin-inline: auto;

        @include a-partir-de(md) {
          margin-inline: unset;
        }
      }
    }

    .mail {
      padding: 1rem;
      display: flex;
      justify-content: space-between;
      width: 100%;
      align-items: center;
      gap: 0.75rem;
      border: none;
      background: transparent;
      cursor: pointer;
      text-align: left;
      border-bottom: 1px solid var(--border-default-grey);
      border-left: 0.25rem solid var(--background-default-grey);

      .logo {
        display: inline-grid;
        flex-shrink: 0;
        width: 2.5rem;
        height: 2.5rem;
        border-radius: 50%;
        vertical-align: middle;
        font-size: 1rem;
        font-weight: 400;
        line-height: 2.5rem;

        > span {
          transform: translateY(-1px);
          color: black;
          text-align: center;

          &.pink-macaron-sun-406 {
            color: var(--pink-macaron-sun-406-moon-833);
          }
          &.beige-gris-galet-sun-407 {
            color: var(--beige-gris-galet-sun-407-moon-821);
          }
          &.blue-cumulus-sun-368 {
            color: var(--blue-cumulus-sun-368-moon-732);
          }
          &.blue-ecume-sun-247 {
            color: var(--blue-ecume-sun-247-moon-675);
          }
          &.yellow-moutarde-sun-348 {
            color: var(--yellow-moutarde-sun-348-moon-860);
          }
          &.green-bourgeon-sun-425 {
            color: var(--green-bourgeon-sun-425-moon-759);
          }
          &.pink-tuile-sun-425 {
            color: var(--pink-tuile-sun-425-moon-750);
          }
          &.green-archipel-sun-391 {
            color: var(--green-archipel-sun-391-moon-716);
          }
          &.purple-glycine-sun-319 {
            color: var(--purple-glycine-sun-319-moon-630);
          }
        }
      }

      .description {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 0.25rem;

        overflow: hidden;
        flex-grow: 1;
        .entete {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.62rem;
          width: 100%;

          .expediteur {
            flex-shrink: 1;
            margin: 0;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }

          .heure {
            margin: 0;
            width: max-content;
            flex-shrink: 0;
            color: var(--text-mention-grey);
          }
        }
        .objet {
          width: 100%;
          margin: 0;
          color: var(--text-mention-grey);
          display: -webkit-box;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 2;
          line-clamp: 2;
        }
        span {
          overflow: hidden;
          text-overflow: ellipsis;
        }
      }

      .infos {
        display: flex;
        align-items: center;
        gap: 1.5rem;

        :global(dsfr-button) {
          min-height: 2rem;
        }
      }

      &.non-lu {
        padding-right: 1.5rem;
        border-left: 0.25rem solid var(--border-default-blue-france);
        .description {
          .expediteur {
            font-weight: bold;
          }
          .heure {
            color: var(--text-title-grey);
            font-weight: bold;
          }
        }

        &:hover {
          background-color: var(--background-contrast-blue-france);
        }
      }

      &.lu {
        .description {
          .expediteur {
            font-weight: normal;
          }

          .objet {
            font-weight: normal;
          }
        }

        &:hover {
          background-color: var(--background-alt-blue-france);
        }
      }
    }
  }
</style>
