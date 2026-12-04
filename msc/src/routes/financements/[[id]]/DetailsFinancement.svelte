<script lang="ts">
  import { DsfrContainer } from '@lab-anssi/ui-kit';
  import { onMount } from 'svelte';

  import type { Financement } from '$lib/financements/financement';
  import type { PropriétésFilAriane } from '$lib/ui/filAriane';
  import Heros from '$lib/ui/Heros.svelte';
  import Lien from '$lib/ui/Lien.svelte';

  import BadgeTypeFinancement from './BadgeTypeFinancement.svelte';
  import MenuFinancement from './MenuFinancement.svelte';
  import SectionDetailsFinancement from './SectionDetailsFinancement.svelte';

  const { financement }: { financement: Financement } = $props();
  const sections = $derived(
    [
      { ancre: 'objectifs', titre: 'Objectifs', detail: financement.objectifs },
      { ancre: 'operations-eligibles', titre: 'Opérations éligibles', detail: financement.opérationsÉligibles },
      { ancre: 'beneficiaires', titre: 'Bénéficiaires', detail: financement.bénéficiaires },
      { ancre: 'montant', titre: 'Montant', detail: financement.montant },
      { ancre: 'conditions', titre: 'Conditions', detail: financement.condition },
    ].filter((section) => section.detail)
  );

  let contenu: HTMLDivElement;
  let sectionActive = $derived(sections[0]?.ancre);
  onMount(() => {
    const ancre = document.getElementById(window.location.hash.slice(1));
    if (ancre && contenu.contains(ancre)) {
      void attendChargementImages().then(() => {
        if (ancre.isConnected) ancre.scrollIntoView();
      });
    }
    const observateur = new IntersectionObserver(
      (entrées) => {
        const titre = entrées.find((entrée) => entrée.isIntersecting)?.target.querySelector('h2');
        if (titre) sectionActive = titre.id;
      },
      { rootMargin: '-20% 0% -80% 0%' }
    );
    contenu.querySelectorAll('section').forEach((section) => observateur.observe(section));
    return () => observateur.disconnect();
  });

  const attendChargementImages = async () => {
    const images = contenu.querySelectorAll('img');
    await Promise.all(
      Array.from(images).map((image) => {
        if (image.complete) return Promise.resolve();
        return new Promise((res) => {
          image.addEventListener('load', res);
          image.addEventListener('error', res);
        });
      })
    );
  };

  const propriétésFilAriane: PropriétésFilAriane = $derived({
    parents: [{ nom: 'Financements cyber', lien: '/financements' }],
    feuille: financement.nom,
  });
</script>

<Heros
  format="heros"
  cacheIllustration
  titre={financement.nom}
  theme="clair"
  description={`Zone géographique éligible pour cette aide\u00a0: ${financement.périmètresGéographiques}`}
  {propriétésFilAriane}
>
  {#snippet tags()}
    <div class="badges">
      {#each financement.typesDeFinancement as type (type)}
        <BadgeTypeFinancement {type}></BadgeTypeFinancement>
      {/each}
    </div>
  {/snippet}

  {#snippet actions()}
    {#if financement.sources?.[0]}
      <div class="source">
        <Lien
          href={financement.sources[0]}
          blank
          apparence="bouton"
          type="primaire"
          taille="lg"
          libelle="Bénéficier de cette aide"
        />
      </div>
    {/if}
  {/snippet}
</Heros>

<div bind:this={contenu}>
  {#if sections.length}
    <MenuFinancement {sections} {sectionActive} mode="mobile" tags={financement.entitésÉligibles} />
  {/if}

  <div class="corps">
    <DsfrContainer>
      <div class="contenu-section">
        {#if sections.length}
          <MenuFinancement {sections} {sectionActive} mode="desktop" tags={financement.entitésÉligibles} />
        {/if}
        <div class="fiche">
          <div class="financePar">
            <p>Financé par&nbsp;: <strong>{financement.financeur}</strong></p>
          </div>
          {#each sections as section (section.ancre)}
            <SectionDetailsFinancement {...section} />
          {/each}
          {#if financement.sources?.[0]}
            <Lien
              href={financement.sources[0]}
              blank
              apparence="bouton"
              type="primaire"
              libelle="Bénéficier de cette aide"
            />
          {/if}
          <Lien href="#" libelle="Haut de page" icone="arrow-up-fill" />
          <p class="note-information texte-mention-xs">
            Nous vous recommandons de vous adresser directement aux organismes gestionnaires mentionnés dans la fiche
            pour déterminer si votre projet est éligible à une aide. Enfin, si vous notez des omissions ou des erreurs
            dans cette fiche, merci de nous adresser vos remarques en nous contactant sur le <Lien
              href="https://aide.messervices.cyber.gouv.fr/fr/?chat=ouvert"
              libelle="chat"
              neutre
            ></Lien>
          </p>
        </div>
      </div>
    </DsfrContainer>
  </div>
</div>

<style lang="scss">
  @use '../../../styles/responsive' as *;

  .badges {
    display: flex;
    align-items: flex-start;
    align-content: flex-start;
    gap: 0.5rem;
    align-self: stretch;
    flex-wrap: wrap;
    margin-top: 1.5rem;
  }

  .corps {
    padding: 3rem 0 4.5rem;

    .contenu-section {
      display: flex;
      align-items: flex-start;
      gap: 1.5rem;
      align-self: stretch;

      .fiche {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        flex: 1 0 0;
        gap: 2rem;
      }
    }
  }
</style>
