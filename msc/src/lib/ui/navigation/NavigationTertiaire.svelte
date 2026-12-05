<script lang="ts">
  import { DsfrTabnav } from '@lab-anssi/ui-kit';
  import { onMount } from 'svelte';

  import { extraisSegmentsDuFragment, réécritFragmentDepuis } from '$lib/navigation/fragmentDeNavigation.svelte';

  type Lien = { emoji?: string; label: string; fragment: string };
  type Props = {
    liens: Lien[];
    lienActif: string;
    centré?: boolean;
  };

  let { liens, lienActif = $bindable(), centré }: Props = $props();

  const changeLeLienCourant = () => {
    réécritFragmentDepuis(
      liens.map((lien) => lien.fragment),
      '&'
    );
    const [section] = extraisSegmentsDuFragment(window.location.hash);
    lienActif = liens.find((lien) => lien.fragment === `#${section}`)?.fragment ?? liens[0].fragment;
  };

  onMount(() => {
    changeLeLienCourant();
    window.addEventListener('hashchange', changeLeLienCourant);
    return () => window.removeEventListener('hashchange', changeLeLienCourant);
  });
</script>

<DsfrTabnav
  centered={centré}
  links={liens.map((lien) => ({ label: `${lien.emoji ? lien.emoji + ' ' : ''}${lien.label}`, href: lien.fragment }))}
  activeIndex={liens.findIndex((lien) => lien.fragment === lienActif)}
></DsfrTabnav>
