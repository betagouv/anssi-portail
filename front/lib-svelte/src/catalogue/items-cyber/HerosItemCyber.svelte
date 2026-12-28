<script lang="ts">
  import BandeauPage from '@lab-anssi/ui-kit/composants/BandeauPage.svelte';
  import DsfrBadge from '@lab-anssi/ui-kit/dsfr/DsfrBadge.svelte';
  import type { ComponentProps } from 'svelte';

  import { decodeEntiteHtml } from '@plateforme/aseptisationDuHtml';
  import type { PropriétésFilAriane } from '@ui/filAriane';
  import Lien from '@ui/Lien.svelte';

  import type { ItemCyber } from '../Catalogue.types';

  type Props = { item: ItemCyber; image: string; propriétésFilAriane: PropriétésFilAriane };

  const { item, image, propriétésFilAriane }: Props = $props();

  const propriétés: ComponentProps<typeof BandeauPage> = $derived({
    avecFilAriane: true,
    description: decodeEntiteHtml(item.description),
    liensFilAriane: [
      { id: 'noeud-accueil', label: 'Accueil', href: '/' },
      ...(propriétésFilAriane.parents ?? []).map(({ nom, lien }) => ({
        id: 'noeud-catalogue',
        label: nom,
        href: lien,
      })),
      { id: item.nom, label: propriétésFilAriane.feuille, href: '' },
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
    <!-- svelte-ignore svelte_fragment_deprecated (Le kit UI expose encore ce slot nommé.) -->
    <svelte:fragment slot="badgesgroup">
      {@render badge()}
    </svelte:fragment>
    <!-- svelte-ignore svelte_fragment_deprecated (Le kit UI expose encore ce slot nommé.) -->
    <svelte:fragment slot="media">
      {@render illustration()}
    </svelte:fragment>
    <!-- svelte-ignore slot_attribute_deprecated (Le kit UI expose encore ce slot nommé.) -->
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
    <!-- svelte-ignore svelte_fragment_deprecated (Le kit UI expose encore ce slot nommé.) -->
    <svelte:fragment slot="badgesgroup">
      {@render badge()}
    </svelte:fragment>
    <!-- svelte-ignore svelte_fragment_deprecated (Le kit UI expose encore ce slot nommé.) -->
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
