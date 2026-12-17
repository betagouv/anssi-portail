<script lang="ts">
  import { DsfrContainer } from '@lab-anssi/ui-kit';
  import { tick } from 'svelte';

  import Etapier from '@ui/Etapier.svelte';
  import Heros from '@ui/Heros.svelte';

  import NavigationEtapes from './composants/NavigationEtapes.svelte';
  import EtapeApprobation from './etapes/EtapeApprobation.svelte';
  import EtapeExigencesDocuments from './etapes/EtapeExigencesDocuments.svelte';
  import EtapeGouvernance from './etapes/EtapeGouvernance.svelte';
  import EtapeObjectifs from './etapes/EtapeObjectifs.svelte';
  import EtapePerimetre from './etapes/EtapePerimetre.svelte';
  import { EtatPssi } from './etat/etatPssi.svelte';
  import { nombreÉtapes, titresÉtapes } from './referentiels/etapes';

  const état = new EtatPssi();

  let enTêteFormulaire: HTMLDivElement | undefined = $state();
  let premièreÉtapeAffichée = true;

  const titreÉtapeSuivante = $derived(
    état.estDernièreÉtape ? '' : titresÉtapes[(état.étape + 1) as keyof typeof titresÉtapes]
  );

  // À chaque changement d'étape, on ramène le haut du formulaire à l'écran et on y place le focus.
  $effect(() => {
    void état.étape;
    if (premièreÉtapeAffichée) {
      premièreÉtapeAffichée = false;
      return;
    }
    tick().then(() => {
      enTêteFormulaire?.scrollIntoView({ block: 'start' });
      enTêteFormulaire?.focus({ preventScroll: true });
    });
  });
</script>

<Heros
  format="banniere"
  theme="clair"
  titre="Formaliser une PSSI"
  description="Une PSSI est un document court, signé par le dirigeant, qui fixe la gouvernance, les objectifs et les engagements de l’organisation en matière de sécurité numérique."
  propriétésFilAriane={{ feuille: 'Formaliser une PSSI' }}
/>

<div class="page">
  <DsfrContainer>
    <div class="formulaire">
      {#if état.estPremièreÉtape}
        <p class="mention-legale texte-mention-xs">
          Ce générateur n’a valeur ni d’avis juridique ni d’audit. Vous restez responsable de son contenu final, de sa
          conformité et de son approbation par votre dirigeant.
        </p>
      {/if}

      <div class="entete-etape" tabindex="-1" bind:this={enTêteFormulaire}>
        <Etapier
          etapeCourante={état.étape}
          nombreEtapes={nombreÉtapes}
          titreEtapeCourante={titresÉtapes[état.étape]}
          titreEtapeSuivante={titreÉtapeSuivante}
          cacheTitreEtapeSuivante={état.estDernièreÉtape}
        />
      </div>

      {#if état.étape === 1}
        <EtapePerimetre données={état.données} />
      {:else if état.étape === 2}
        <EtapeGouvernance {état} />
      {:else if état.étape === 3}
        <EtapeObjectifs {état} />
      {:else if état.étape === 4}
        <EtapeExigencesDocuments {état} />
      {:else}
        <EtapeApprobation données={état.données} />
      {/if}

      <NavigationEtapes
        estDernièreÉtape={état.estDernièreÉtape}
        estPremièreÉtape={état.estPremièreÉtape}
        surPrécédente={() => état.étapePrécédente()}
        surSuivante={() => état.étapeSuivante()}
      />
    </div>
  </DsfrContainer>
</div>

<style lang="scss">
  .page {
    padding: 3rem 0 4.5rem;
  }

  .formulaire {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    max-width: 42rem;
  }

  .mention-legale {
    margin: 0;
  }

  .entete-etape:focus {
    outline: none;
  }
</style>
