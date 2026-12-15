<script lang="ts">
  import type { MiniTest } from '@mini-tests/miniTest';
  import RetourUtilisateurSurContenu from '@ui/RetourUtilisateurSurContenu.svelte';

  import BoutonsPartagePage from './BoutonsPartagePage.svelte';

  const {
    cheminPartagé,
    sujetMail,
    typeDeRetour,
  }: { cheminPartagé: string; sujetMail: string; typeDeRetour: MiniTest } = $props();
</script>

<dsfr-container class="partage-test">
  <div class="contenu-section">
    <div class="retour">
      <RetourUtilisateurSurContenu {typeDeRetour}>
        <p class="texte-article-lg">Ce test vous a-t-il aidé&#8239;?</p>
      </RetourUtilisateurSurContenu>
    </div>
    <BoutonsPartagePage {cheminPartagé} {sujetMail} />
  </div>
</dsfr-container>

<style lang="scss">
  @use '../../../../assets/styles/responsive' as *;

  .partage-test {
    padding: 2rem 0;

    .contenu-section {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;

      @include a-partir-de(md) {
        flex-direction: row;
      }

      .retour {
        flex: 1;

        .texte-article-lg {
          font-weight: bold;
          margin-bottom: 1rem;
        }
      }
    }
  }
</style>
