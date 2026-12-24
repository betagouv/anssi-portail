<script lang="ts">
  import BandeauPage from '@lab-anssi/ui-kit/composants/BandeauPage.svelte';
  import { decodeHTML } from 'entities';

  import { Seo } from '@plateforme/seo';
  import Carte from '@ui/Carte.svelte';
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

<div class="dsfr-container prestataires-labellises">
  <div class="contenu-section">
    {#each prestataires as { name, url, description, domaine } (name)}
      <Carte
        nouvelOnglet
        description={decodeHTML(description)}
        détailBas={domaine}
        href={url}
        niveauTitre="h2"
        titre={name}
      />
    {/each}
  </div>
</div>

<style lang="scss">
  @use '../../../../assets/styles/responsive' as *;

  .prestataires-labellises {
    padding-block: 48px 72px;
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
