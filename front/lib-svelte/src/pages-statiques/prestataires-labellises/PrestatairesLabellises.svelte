<script lang="ts">
  import BandeauPage from '@lab-anssi/ui-kit/composants/BandeauPage.svelte';
  import DsfrCard from '@lab-anssi/ui-kit/dsfr/DsfrCard.svelte';
  import { decodeHTML } from 'entities';

  import { Seo } from '@plateforme/seo';
  import { fabriqueFilAriane } from '@ui/filAriane';

  import { prestataires } from './prestataires';

  const titre = 'Prestataires qualifiés et labellisés';
  const propriétésFilAriane = { feuille: titre };
</script>

<Seo
  donnéesStructurées={() => ({
    type: 'CollectionPage',
    filAriane: propriétésFilAriane,
    liste: prestataires,
  })}
/>

<BandeauPage
  {titre}
  avecFilAriane
  liensFilAriane={fabriqueFilAriane(propriétésFilAriane)}
  type="simple"
  theme="clair"
  description="Votre organisation a déjà mis en œuvre des premières actions pour renforcer sa cyber&shy;sécurité et souhaite approfondir la démarche engagée&#8239;? Découvrez des services et ressources sélectionnés par l’ANSSI pour vous aider."
/>

<dsfr-container class="prestataires-labellises">
  <div class="contenu-section">
    {#each prestataires as { name, url, description, domaine } (name)}
      <DsfrCard
        actionMarkup="a"
        blank
        description={decodeHTML(description)}
        detailEnd={domaine}
        enlarge
        hasDescription
        hasDetailEnd
        href={url}
        markup="h2"
        title={name}
      />
    {/each}
  </div>
</dsfr-container>

<style lang="scss">
  @use '../../../../assets/styles/responsive' as *;

  .prestataires-labellises {
    padding: 48px 0 72px;
  }

  .contenu-section {
    display: grid;
    gap: 24px;
    grid-template-columns: 1fr;

    @include a-partir-de(sm) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
</style>
