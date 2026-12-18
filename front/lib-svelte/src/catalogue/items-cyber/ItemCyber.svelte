<script lang="ts">
  import { onMount } from 'svelte';

  import { Seo } from '@plateforme/seo';
  import type { EntitéPrincipale, Référence } from '@seo/donneesLieesJson.schema';
  import { référence, texte, urlAbsolue } from '@seo/donneesStructurees';
  import type { PropriétésFilAriane } from '@ui/filAriane';
  import Lien from '@ui/Lien.svelte';

  import type { ItemCyber as DonnéesItemCyber } from '../Catalogue.types';
  import HerosItemCyber from './HerosItemCyber.svelte';
  import PresentationItemCyber from './PresentationItemCyber.svelte';
  import PublicCibleItemCyber from './PublicCibleItemCyber.svelte';
  import { élémentLePlusVisible } from './scroll';
  import SommaireItemCyber from './SommaireItemCyber.svelte';

  type Props = { item: DonnéesItemCyber };

  const { item }: Props = $props();

  let contenu: HTMLDivElement;
  let ancreActive = $state('#explication');

  onMount(() => {
    const sections = contenu.querySelectorAll<HTMLElement>(':scope > section[id]');
    const suisAncre = () => {
      ancreActive = window.location.hash === '#cible' ? '#cible' : '#explication';
    };
    let raf: number | undefined;
    const suisDéfilement = () => {
      if (raf !== undefined) return;
      raf = requestAnimationFrame(() => {
        raf = undefined;
        const section = élémentLePlusVisible(sections, window.innerHeight);
        if (section) ancreActive = `#${section.id}`;
      });
    };

    suisAncre();
    window.addEventListener('hashchange', suisAncre);
    window.addEventListener('scroll', suisDéfilement);
    return () => {
      window.removeEventListener('hashchange', suisAncre);
      window.removeEventListener('scroll', suisDéfilement);
      if (raf !== undefined) cancelAnimationFrame(raf);
    };
  });

  const image = $derived('/assets/images/illustrations-services/' + item.illustration);
  const ressourcesPédagogiques = [
    '/ressources/cyber-enjeux',
    '/ressources/cyber-enjeux-pro',
    '/ressources/reflexes-cyber',
  ];

  const entitéPrincipale = (item: DonnéesItemCyber, url: URL): EntitéPrincipale => {
    const name = texte(item.nom);
    const description = texte(item.description);
    const image = new URL('/assets/images/illustrations-services/' + item.illustration, url).href;
    const lienExterne = urlAbsolue(item.lienExterne, url);
    const anssi: Référence<'organization'> | undefined = item.sources?.includes('ANSSI')
      ? référence(url, 'organization', '/')
      : undefined;

    if (item.id === '/services/mooc-ebios-rm') {
      return { '@type': 'Course', name, description, image, inLanguage: 'fr', provider: anssi };
    }
    if (item.typologie === 'service' || item.id === '/ressources/secnumedu') {
      return {
        '@type': anssi ? 'GovernmentService' : 'Service',
        name,
        description,
        image,
        serviceType: 'Cybersécurité',
        provider: anssi,
        ...(lienExterne ? { availableChannel: { '@type': 'ServiceChannel', serviceUrl: lienExterne } } : {}),
      };
    }
    if (ressourcesPédagogiques.includes(item.id) || item.typologie === 'contenu') {
      return {
        '@type': ressourcesPédagogiques.includes(item.id) ? ['CreativeWork', 'LearningResource'] : 'CreativeWork',
        name,
        description,
        image,
        inLanguage: 'fr',
        publisher: anssi,
        ...(lienExterne?.endsWith('.zip')
          ? { encoding: { '@type': 'MediaObject', contentUrl: lienExterne, encodingFormat: 'application/zip' } }
          : {}),
      };
    }
    return { '@type': 'Thing', name, description };
  };

  const propriétésFilAriane: PropriétésFilAriane = $derived({
    parents: [{ nom: 'Guides et ressources', lien: '/catalogue' }],
    feuille: item.nom,
  });
</script>

<Seo
  cheminCanonique={item?.id}
  titre={item?.titreHtml}
  description={item?.metaDescription}
  donnéesStructurées={({ url }) => {
    if (!item) return;
    return {
      type: 'ItemPage',
      collection: '/catalogue',
      filAriane: propriétésFilAriane,
      entitéPrincipale: entitéPrincipale(item, url),
    };
  }}
/>

<HerosItemCyber {item} {image} {propriétésFilAriane} />

<SommaireItemCyber replié {ancreActive} />

<dsfr-container class="article">
  <div class="contenu-section">
    <SommaireItemCyber {ancreActive} sources={item.sources ?? []} />

    <div class="contenu-article" bind:this={contenu}>
      <PresentationItemCyber {item} {image} />
      <PublicCibleItemCyber {item} />

      <div class="haut-de-page">
        <Lien href="#haut-de-page" libelle="Haut de page" />
      </div>
    </div>
  </div>
</dsfr-container>

<style lang="scss">
  @use '../../../../assets/styles/responsive' as *;

  .article {
    padding-block: 40px 0;

    @include a-partir-de(lg) {
      padding-block-start: 48px;
    }

    .contenu-section {
      display: flex;
      flex-direction: column;

      @include a-partir-de(lg) {
        flex-direction: row;
        gap: 32px;
      }
    }
  }

  .haut-de-page {
    margin: 0 auto 40px;
    text-align: center;

    @include a-partir-de(md) {
      text-align: left;
    }
  }
</style>
