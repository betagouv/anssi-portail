<script lang="ts">
  import DsfrContainer from '@lab-anssi/ui-kit/dsfr/DsfrContainer.svelte';

  import { Seo } from '@plateforme/seo';
  import { entréeDePage, texte } from '@seo/donneesStructurees';
  import Heros from '@ui/Heros.svelte';
  import Lien from '@ui/Lien.svelte';

  import type { CollectionGuideLien, Guide } from '../Guide.types';

  type EntréeGuide = Pick<Guide, 'id' | 'nom' | 'langue'>;
  type GuideEtTraduction = { guide: EntréeGuide; traductionAnglaise?: EntréeGuide };

  let {
    collectionGuide,
    guidesCollection,
  }: { collectionGuide: CollectionGuideLien; guidesCollection: GuideEtTraduction[] } = $props();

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
    liste: guidesCollection.flatMap(({ guide, traductionAnglaise }) => [
      entréeDePage(url, libelléGuide(guide), `/guides/${guide.id}`),
      ...(traductionAnglaise
        ? [entréeDePage(url, libelléGuide(traductionAnglaise), `/guides/${traductionAnglaise.id}`)]
        : []),
    ]),
  })}
/>

<Heros {titre} {description} {propriétésFilAriane} format="banniere" theme="clair" />

<DsfrContainer>
  <section class="guides">
    <h2>Les guides de la collection</h2>
    <ul>
      {#each guidesCollection as { guide, traductionAnglaise } (guide.id)}
        <li>
          <Lien href={`/guides/${guide.id}`} libelle={libelléGuide(guide)} />
          {#if traductionAnglaise}
            (EN: <span lang="en">
              <Lien href={`/guides/${traductionAnglaise.id}`} libelle={texte(traductionAnglaise.nom)} />
            </span>)
          {/if}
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
