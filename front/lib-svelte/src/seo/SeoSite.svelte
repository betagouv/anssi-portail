<script lang="ts">
  import { getContext } from 'svelte';

  import { référence, sérialiseScriptsJsonLd, type MétadonnéesSeo } from './donneesStructurees';

  const contexte = getContext<MétadonnéesSeo | undefined>('seo');
  const location = getContext<URL | undefined>('location');
  const site = new URL('/', contexte?.url ?? location ?? 'https://messervices.cyber.gouv.fr');
  const organisation = référence(site, 'organization');

  const scriptsJsonLd = sérialiseScriptsJsonLd([
    {
      '@type': 'GovernmentOrganization',
      ...organisation,
      name: 'ANSSI',
      alternateName: "Agence nationale de la sécurité des systèmes d'information",
      url: 'https://cyber.gouv.fr/',
      logo: { '@type': 'ImageObject', url: new URL('/assets/images/logo-anssi.svg', site).href },
      description:
        "Créée en 2009, l'ANSSI est l'autorité nationale en matière de cybersécurité et de cyberdéfense. Son action pour la protection de la Nation se traduit en cinq missions : défendre, connaître, partager, accompagner et réguler.",
      sameAs: [
        'https://fr.wikipedia.org/wiki/Agence_nationale_de_la_s%C3%A9curit%C3%A9_des_syst%C3%A8mes_d%27information',
      ],
    },
    {
      '@type': 'WebSite',
      ...référence(site, 'website'),
      name: 'MesServicesCyber',
      url: site.href,
      inLanguage: 'fr',
      publisher: organisation,
      description:
        "La plateforme de l'ANSSI pour faciliter l'accès de tous aux services et ressources de cybersécurité.",
    },
  ]);
</script>

<svelte:head>
  <!-- eslint-disable-next-line svelte/no-at-html-tags -->
  {@html scriptsJsonLd}
</svelte:head>
