<script lang="ts">
  import DsfrNavigation, { type DsfrNavigationProps } from '@lab-anssi/ui-kit/dsfr/DsfrNavigation.svelte';

  import { creeLienContactsUtiles } from '@contacts/contacts';
  import { profilStore } from '@identification/profil.store';
  import { cheminDePage } from '@seo/cheminDePage';
  import { détecteRendu } from '@utils/rendu.svelte';

  let estConnecte = () => !!$profilStore;

  const rendu = détecteRendu();

  const cheminRelatif = cheminDePage() ?? (typeof window !== 'undefined' ? window.location.pathname : '/');

  const itemDeMenu = (label: string, href: string, active: boolean) => ({
    label,
    id: `nav-${label.toLowerCase().replaceAll(' ', '-')}`,
    href,
    active,
  });

  const lienParcoursUtilisateur = $derived(
    $profilStore?.parcoursSecurisation.parcoursActuel === null
      ? '/parcours-securisation'
      : $profilStore?.parcoursSecurisation.parcoursActuel === 'allégé'
        ? '/modules/1'
        : '/parcours-complet'
  );
  const lienParcoursSécurisation = $derived(estConnecte() ? lienParcoursUtilisateur : '/parcours-securisation');
  const menu = $derived<DsfrNavigationProps['items']>([
    ...(rendu.estPlusPetitQueBureau ? [itemDeMenu('Accueil', '/', cheminRelatif === '/')] : []),

    itemDeMenu(
      '🚀 Protéger mon organisation',
      lienParcoursSécurisation,
      ['/parcours-securisation', '/parcours-cyberdepart', '/parcours-complet'].includes(cheminRelatif) ||
        ['/modules/', '/mesures/'].some((lien) => cheminRelatif.startsWith(lien))
    ),

    itemDeMenu(
      'Faire le test !',
      '/faire-le-test',
      ['/faire-le-test', '/test-maturite', '/ma-maturite', '/session-groupe', '/exposition'].includes(cheminRelatif) ||
        ['/vrai-faux', '/reflexes-cyber-en-ligne'].some((lien) => cheminRelatif.startsWith(lien))
    ),

    itemDeMenu(
      'Guides et ressources',
      '/catalogue',
      cheminRelatif === '/catalogue' ||
        cheminRelatif.startsWith('/guides/') ||
        cheminRelatif.startsWith('/ressources/') ||
        cheminRelatif.startsWith('/services/')
    ),

    ...(estConnecte() ? [itemDeMenu('Favoris', '/favoris', cheminRelatif === '/favoris')] : []),

    {
      label: 'Contacts et financements',
      id: 'nav-contacts',
      type: 'menu',
      collapsable: true,
      collapseId: 'nav-contacts',
      active:
        ['/contacts', '/prestataires-labellises', '/financements'].includes(cheminRelatif) ||
        cheminRelatif.startsWith('/financements/') ||
        cheminRelatif.startsWith('/contacts'),
      items: [
        itemDeMenu('Contacts cyber', creeLienContactsUtiles($profilStore), cheminRelatif.startsWith('/contacts')),
        itemDeMenu(
          'Prestataires qualifiés et labellisés',
          '/prestataires-labellises',
          cheminRelatif === '/prestataires-labellises'
        ),
        itemDeMenu(
          'Financements',
          '/financements',
          cheminRelatif === '/financements' || cheminRelatif.startsWith('/financements/')
        ),
      ],
    },

    ...(rendu.estPlusPetitQueBureau ? [itemDeMenu('Directive NIS 2', '/nis2', cheminRelatif === '/nis2')] : []),
  ]);
</script>

<DsfrNavigation items={menu} id="barre-navigation" ariaLabel="Navigation principale">
  <!-- svelte-ignore svelte_fragment_deprecated (Le kit UI expose encore ce slot nommé.) -->
  <svelte:fragment slot="afternavigation">
    {#if rendu.estBureau}
      <a href="/nis2" class="bouton-nis2">
        <img src="/assets/images/badge-nis2.svg" alt="Directive NIS2" />
      </a>
    {/if}
  </svelte:fragment>
</DsfrNavigation>

<style lang="scss">
  .bouton-nis2 {
    border-top: 1px solid var(--border-default-grey);
    background-color: var(--yellow-moutarde-975, #fef5e8);
    width: 86px;
    display: flex;
    align-items: center;
    justify-content: center;
    height: 56px;
    padding: 0;

    &:hover {
      background: var(--yellow-moutarde-975-75-hover);
    }
    &:active {
      background: var(--yellow-moutarde-975-75-active);
    }
  }
</style>
