<script lang="ts">
  import { BandeauPage, DsfrBadge } from '@lab-anssi/ui-kit';
  import type { ComponentProps } from 'svelte';

  import { decodeEntiteHtml } from '@plateforme/aseptisationDuHtml';
  import Lien from '@ui/Lien.svelte';

  import type { ItemCyber } from '../Catalogue.types';

  type Props = { item: ItemCyber; image: string };

  const { item, image }: Props = $props();

  const propriétés: ComponentProps<typeof BandeauPage> = $derived({
    avecFilAriane: true,
    description: decodeEntiteHtml(item.description),
    liensFilAriane: [
      { id: 'noeud-accueil', label: 'Accueil', href: '/' },
      { id: 'noeud-catalogue', label: 'Guides et ressources', href: '/catalogue' },
      { id: item.nom, label: item.nom, href: '' },
    ],
    titre: item.nom,
    theme: 'clair',
    type: 'fiche',
  });
</script>

{#snippet badge()}
  {#if item.typologie === 'service'}
    <DsfrBadge hasIcon icon="shake-hands-fill" type="accent" accent="yellow-tournesol" size="sm" label="Service" />
  {:else if item.typologie === 'outil'}
    <DsfrBadge hasIcon icon="mac-fill" type="accent" accent="pink-tuile" size="sm" label="Outil" />
  {/if}
{/snippet}

{#snippet illustration()}
  <figure class="illustration">
    <img src={image} alt="" />
  </figure>
{/snippet}

{#if item.lienExterne}
  <BandeauPage {...propriétés}>
    <svelte:fragment slot="badgesgroup">
      {@render badge()}
    </svelte:fragment>
    <svelte:fragment slot="media">
      {@render illustration()}
    </svelte:fragment>
    <div slot="buttonsgroup">
      <Lien
        apparence="bouton"
        blank
        classe="lien-externe-produit"
        source="Page produit"
        cible={item.nom}
        href={item.lienExterne}
        libelle="Accéder au service"
        taille="lg"
      />
    </div>
  </BandeauPage>
{:else}
  <BandeauPage {...propriétés}>
    <svelte:fragment slot="badgesgroup">
      {@render badge()}
    </svelte:fragment>
    <svelte:fragment slot="media">
      {@render illustration()}
    </svelte:fragment>
  </BandeauPage>
{/if}

<style lang="scss">
  @use '../../../../assets/styles/responsive' as *;

  .illustration {
    display: none;
    margin: 0;

    @include a-partir-de(lg) {
      display: block;
    }

    img {
      display: block;
      max-width: 100%;
    }
  }
</style>
