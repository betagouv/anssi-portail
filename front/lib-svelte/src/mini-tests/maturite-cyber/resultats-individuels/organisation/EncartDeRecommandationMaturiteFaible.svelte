<script lang="ts">
  import EncartPromotionParcoursBasique from '@parcours-securisation/EncartPromotionParcoursBasique.svelte';
  import TagProgrammeGratuit from '@parcours-securisation/TagProgrammeGratuit.svelte';

  interface Props {
    urlBase?: string;
  }

  let { urlBase = '' }: Props = $props();
</script>

<dsfr-container class="invitation">
  <div class="contenu-section">
    <hgroup class="preambule">
      <h1>Renforcez votre cybersécurité dès maintenant</h1>
      <p>
        Votre organisation n’est pas suffisamment protégée face aux cybermenaces. L’ANSSI vous recommande de
        <b>mettre en place des premières mesures simples</b> pour vous protéger rapidement.
      </p>
    </hgroup>
    <lab-anssi-icone nom="arrow-down-s-line" taille="lg"></lab-anssi-icone>
  </div>
</dsfr-container>
<div class="contenu-encart-parcours-securisation">
  <EncartPromotionParcoursBasique
    titre="12 mesures simples pour protéger votre organisation contre les cyberattaques"
    description="Un programme d'accompagnement gratuit, pensé pour les non-experts."
    {urlBase}
  >
    {#snippet tags()}
      <TagProgrammeGratuit />
    {/snippet}
  </EncartPromotionParcoursBasique>
</div>
<dsfr-container class="contenu-encart-cyberdepart">
  <p>
    <b>Vous préférez échanger avec un Aidant cyber&#8239;?</b> Le diagnostic cyberdépart vous permet de bénéficier d’un
    accompagnement gratuit d’1 heure avec un Aidant cyber bénévole, à distance ou dans vos locaux. Retrouvez votre plan
    d’action sur MesServicesCyber.
    <dsfr-link label="Demander un accompagnement gratuit" neutral href="{urlBase}/cyberdepart/diagnostic-gratuit"
    ></dsfr-link>
  </p>
</dsfr-container>

<style lang="scss">
  @use '../../../../../../assets/styles/responsive' as *;
  @use '../../../../../../assets/styles/grille' as *;

  .invitation {
    margin-top: 4rem;

    .contenu-section {
      display: flex;
      flex-direction: column;
      gap: 24px;

      p {
        font-size: 1.125rem;
        line-height: 1.75rem;
        margin: 0;
      }

      hgroup.preambule {
        text-align: center;
        align-self: center;
        @include a-partir-de(lg) {
          max-width: taille-pour-colonnes(10);
        }

        h1 {
          margin: 0 0 24px;
        }
      }

      lab-anssi-icone {
        align-self: center;
      }
    }
  }

  .contenu-encart-cyberdepart {
    padding: 48px 0;
    background-color: var(--background-alt-blue-france);
  }

  .contenu-encart-parcours-securisation {
    margin-top: 48px;
    padding: 96px 0 24px;
    background-color: var(--yellow-moutarde-925-125);

    @include a-partir-de(md) {
      padding-bottom: 96px;
    }
  }
</style>
