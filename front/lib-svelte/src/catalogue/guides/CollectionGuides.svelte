<script lang="ts">
  import DsfrContainer from '@lab-anssi/ui-kit/dsfr/DsfrContainer.svelte';

  import { Seo } from '@plateforme/seo';
  import { entréeDePage, texte } from '@seo/donneesStructurees';
  import Heros from '@ui/Heros.svelte';
  import Lien from '@ui/Lien.svelte';

  import type { CollectionGuideLien, Guide } from '../Guide.types';

  type EntréeGuide = Pick<Guide, 'id' | 'nom' | 'langue'>;
  let { collectionGuide, guidesCollection }: { collectionGuide: CollectionGuideLien; guidesCollection: EntréeGuide[] } =
    $props();

  const titre = $derived(`Guides de l’ANSSI – ${collectionGuide.libellé}`);
  const description = $derived(
    `Consultez les guides et recommandations de l’ANSSI de la collection ${collectionGuide.libellé}.`
  );
  const propriétésFilAriane = $derived({
    parents: [{ nom: 'Guides et ressources', lien: '/catalogue' }],
    feuille: collectionGuide.libellé,
  });
  const libelléGuide = (guide: EntréeGuide) => `${texte(guide.nom)}${guide.langue === 'EN' ? ' (EN)' : ''}`;
</script>

<Seo
  {titre}
  {description}
  cheminCanonique={collectionGuide.chemin}
  donnéesStructurées={({ url }) => ({
    type: 'CollectionPage',
    collection: '/catalogue',
    filAriane: propriétésFilAriane,
    liste: guidesCollection.map((guide) => entréeDePage(url, libelléGuide(guide), `/guides/${guide.id}`)),
  })}
/>

<Heros {titre} {description} {propriétésFilAriane} format="banniere" theme="clair" />

<DsfrContainer>
  <section class="guides">
    <h2>Les guides de la collection</h2>
    <ul>
      {#each guidesCollection as guide (guide.id)}
        <li>
          <Lien href={`/guides/${guide.id}`} libelle={libelléGuide(guide)} />
        </li>
      {/each}
    </ul>
  </section>
</DsfrContainer>

<style lang="scss">
  .guides {
    padding: 2rem 0;

    li {
      margin-bottom: 0.75rem;
    }
  }
</style>
