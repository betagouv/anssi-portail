<script lang="ts">
  import CarteContactCampus from '$msc/contacts/CarteContactCampus.svelte';
  import CarteContactCOT from '$msc/contacts/CarteContactCOT.svelte';
  import CarteContactCSIRT from '$msc/contacts/CarteContactCSIRT.svelte';
  import CarteContactNational from '$msc/contacts/CarteContactNational.svelte';
  import CarteContactSectoriel from '$msc/contacts/CarteContactSectoriel.svelte';
  import { estCodeRegion, type ContactsInitiaux } from '$msc/contacts/contacts.type';
  import { creeLeFragmentDeNavigation } from '$msc/navigation/fragmentDeNavigation.svelte';
  import { utiliseProfil } from '$msc/stores/profil.store';
  import type { PropriétésFilAriane } from '$msc/ui/filAriane';
  import FiltresBureau from '$msc/ui/FiltresBureau.svelte';
  import FiltresMobile from '$msc/ui/FiltresMobile.svelte';
  import Heros from '$msc/ui/Heros.svelte';

  import { estCodeSecteurContact } from '@anssi-portail/contacts-sectoriels';

  import type { PageProps } from './$types';
  import FiltresContacts from './FiltresContacts.svelte';
  import NoteInformation from './NoteInformation.svelte';

  const profilStore = utiliseProfil();

  const { data }: PageProps = $props();
  const contactsInitiaux = $derived(data.contactsInitiaux as ContactsInitiaux);
  let regionSelectionnee = $derived(data.regionInitiale ?? '');
  let secteurSelectionne: string = $state('');

  const contactsRegionaux = $derived(
    estCodeRegion(regionSelectionnee) ? contactsInitiaux?.regionaux[regionSelectionnee] : undefined
  );

  const contactSectoriel = $derived(
    estCodeSecteurContact(secteurSelectionne) ? contactsInitiaux?.sectoriels[secteurSelectionne] : undefined
  );

  $effect(() => {
    const région = data.regionInitiale;
    const fragmentDeNavigation = creeLeFragmentDeNavigation(région ? `#?region=${région}` : undefined);

    $effect(() => {
      const parametreRegion = fragmentDeNavigation.extraisValeur('region', '');
      regionSelectionnee = estCodeRegion(parametreRegion) ? parametreRegion : '';
      const parametreSecteur = fragmentDeNavigation.extraisValeur('secteur', '');
      secteurSelectionne = estCodeSecteurContact(parametreSecteur) ? parametreSecteur : '';
    });
    $effect(() => {
      fragmentDeNavigation.change('region', regionSelectionnee);
      fragmentDeNavigation.change('secteur', secteurSelectionne);
      fragmentDeNavigation.actualise();
    });
  });

  const propriétésFilAriane: PropriétésFilAriane = { feuille: 'Contacts cyber' };
</script>

<div id="contacts">
  {#key data}
    <Heros
      description="Des contacts cyber de proximité pour vous orienter et répondre à vos questions."
      format="banniere"
      {propriétésFilAriane}
      theme="clair"
      titre="Contacts cyber"
    />

    {#snippet filtres()}
      <FiltresContacts bind:regionSelectionnee bind:secteurSelectionne />
    {/snippet}

    {#if !$profilStore}
      <FiltresMobile filtreActif={false}>
        {@render filtres()}
      </FiltresMobile>
    {/if}

    <dsfr-container>
      <div class="contenu-section">
        {#if !$profilStore}
          <FiltresBureau filtreActif={false}>
            {@render filtres()}
          </FiltresBureau>
        {/if}

        {#if contactsRegionaux || contactSectoriel}
          <div class={['contacts', $profilStore ? 'centre' : '']}>
            <NoteInformation />

            {#if contactsRegionaux}
              <h2>Contacts régionaux</h2>

              {#if contactsRegionaux.COT}
                <CarteContactCOT contact={contactsRegionaux.COT} désignation={contactsRegionaux.designation} />
              {/if}

              {#if contactsRegionaux.CSIRT}
                <CarteContactCSIRT contact={contactsRegionaux.CSIRT} />
              {/if}

              {#if contactsRegionaux.campus}
                <CarteContactCampus contact={contactsRegionaux.campus} />
              {/if}
            {/if}

            {#if contactSectoriel}
              <h2>Contacts sectoriels</h2>
              <CarteContactSectoriel contact={contactSectoriel} />
            {/if}

            <h2>Contacts nationaux</h2>

            {#each contactsInitiaux?.nationaux ?? [] as contactNational (contactNational.nom)}
              <CarteContactNational contact={contactNational} />
            {/each}
          </div>
        {:else}
          <div class="aucun-resultat">
            <NoteInformation />
            <img src="/assets/images/contacts-resultat-vide.svg" width="188" height="171" alt="Aucun résultat" />
            <p class="invite">Sélectionnez une région ou un secteur d’activité depuis le menu de filtres.</p>
          </div>
        {/if}
      </div>
    </dsfr-container>
  {/key}
</div>

<style lang="scss">
  @use '../../../../../front/assets/styles/responsive' as *;
  @use '../../../../../front/assets/styles/grille' as *;

  :where(#contacts) * {
    box-sizing: border-box;
  }

  dsfr-container {
    padding: 48px 0 72px;

    .contenu-section {
      display: flex;
      @include a-partir-de(md) {
        gap: 1.5rem;
      }
    }
  }

  h2 {
    margin: 8px 0 0 0;
    font-size: 2rem;
    line-height: 2.5rem;

    @include a-partir-de(lg) {
      width: 790px;
    }
  }

  .contacts {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 24px;

    &.centre {
      @include a-partir-de(lg) {
        align-items: center;
        max-width: taille-pour-colonnes(8);
        margin-left: auto;
        margin-right: auto;
      }

      > :global(*) {
        width: min(100%, 792px);
      }
    }
  }

  .aucun-resultat {
    align-items: center;
    display: flex;
    flex-direction: column;
    gap: 16px;

    img {
      width: 187px;
    }

    .invite {
      color: var(--text-title-grey);
      font-weight: bold;
      font-size: 1.25rem;
      line-height: 1.75rem;
      margin: 0 0 24px;
      max-width: 588px;
      text-align: center;

      @include a-partir-de(md) {
        font-size: 1.375rem;
      }
    }
  }
</style>
