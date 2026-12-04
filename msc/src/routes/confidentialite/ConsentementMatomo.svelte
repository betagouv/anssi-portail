<script lang="ts">
  import { onMount } from 'svelte';

  let caseConsentement: HTMLElement & { checked: boolean; label: string };
  const metsÀJourLeLibellé = () => {
    caseConsentement.label = caseConsentement.checked
      ? 'Vous êtes suivi(e) de manière anonyme. Décochez cette case pour vous exclure du suivi.'
      : 'Vous n’êtes actuellement pas suivi(e). Cochez cette case pour ne plus être exclu(e).';
  };

  onMount(() => {
    let monté = true;
    void customElements.whenDefined('dsfr-checkbox').then(() => {
      if (!monté) return;
      caseConsentement.checked = localStorage.getItem('optOutMatomo') !== 'true';
      metsÀJourLeLibellé();
    });
    return () => {
      monté = false;
    };
  });

  function changeConsentement() {
    localStorage.setItem('optOutMatomo', String(!caseConsentement.checked));
    metsÀJourLeLibellé();
  }
</script>

<dsfr-checkbox id="consentement-matomo" size="sm" bind:this={caseConsentement} onvaluechanged={changeConsentement}
></dsfr-checkbox>
