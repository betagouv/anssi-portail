<script lang="ts">
  import CarrouselDesInterlocuteurs from '@interlocuteurs/CarrouselDesInterlocuteurs.svelte';
  import EquipeBizDev from '@interlocuteurs/EquipeBizDev.svelte';
  import EncartPromotionParcoursBasique from '@parcours-securisation/EncartPromotionParcoursBasique.svelte';
  import TagProgrammeGratuit from '@parcours-securisation/TagProgrammeGratuit.svelte';
  import Lien from '@ui/Lien.svelte';
</script>

<div class="contenu-encart-parcours-basique">
  <EncartPromotionParcoursBasique
    titre="12 mesures simples pour protéger votre organisation contre les cyber&shy;attaques"
    description="Un programme d'accompagnement gratuit, pensé pour les non-experts."
  >
    {#snippet tags()}
      <TagProgrammeGratuit />
    {/snippet}
  </EncartPromotionParcoursBasique>
</div>
<div class="dsfr-container contenu-encart-cyberdepart">
  <p>
    <b>Vous préférez échanger avec un Aidant cyber&#8239;?</b> Le diagnostic cyberdépart vous permet de bénéficier d’un
    accompagnement gratuit d’1 heure avec un Aidant cyber bénévole, à distance ou dans vos locaux. Retrouvez votre plan
    d’action sur MesServicesCyber.
    <Lien libelle="Demander un accompagnement gratuit" neutre href="/cyberdepart/diagnostic-gratuit" />
  </p>
</div>
<div class="dsfr-container interlocuteurs-avec-parcours-securisation">
  <CarrouselDesInterlocuteurs />
</div>

<div class="dsfr-container equipe-biz-dev">
  <EquipeBizDev />
</div>

<style lang="scss">
  .contenu-encart-parcours-basique {
    padding-top: 48px;
  }

  .contenu-encart-cyberdepart {
    padding-block: 48px;
    background-color: var(--background-default-grey);
  }

  .interlocuteurs-avec-parcours-securisation {
    padding-block: 72px 24px;
    background-color: var(--blue-france-850-200);
  }

  .equipe-biz-dev {
    padding-block: 56px;
    background-color: var(--brown-cafe-creme-975-75);
  }
</style>
