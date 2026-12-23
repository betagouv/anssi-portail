<script lang="ts">
  import { untrack } from 'svelte';

  import { estCodeSecteurContact } from '@anssi-portail/contacts-sectoriels';

  import { Seo } from '@plateforme/seo';
  import { profilStore } from '@identification/profil.store';
  import { creeLeFragmentDeNavigation } from '@navigation/fragmentDeNavigation.svelte';
  import { cheminDePage } from '@seo/cheminDePage';
  import type { PointDeContact } from '@seo/donneesLieesJson.schema';
  import { texte, urlAbsolue } from '@seo/donneesStructurees';
  import type { PropriétésFilAriane } from '@ui/filAriane';
  import FiltresBureau from '@ui/FiltresBureau.svelte';
  import FiltresMobile from '@ui/FiltresMobile.svelte';
  import Heros from '@ui/Heros.svelte';

  import CarteContactCampus from './CarteContactCampus.svelte';
  import CarteContactCOT from './CarteContactCOT.svelte';
  import CarteContactCSIRT from './CarteContactCSIRT.svelte';
  import CarteContactNational from './CarteContactNational.svelte';
  import CarteContactSectoriel from './CarteContactSectoriel.svelte';
  import { estCodeRegion, type ContactsInitiaux } from './contacts.type';
  import FiltresContacts from './FiltresContacts.svelte';
  import { libellesRegionsContacts } from './libellesRegions';
  import NoteInformation from './NoteInformation.svelte';

  type Props = {
    contactsInitiaux?: ContactsInitiaux;
    regionInitiale?: string;
  };

  const { contactsInitiaux, regionInitiale = '' }: Props = $props();
  const libelléRégion = $derived(estCodeRegion(regionInitiale) ? libellesRegionsContacts[regionInitiale] : undefined);

  let regionSelectionnee: string = $state(untrack(() => regionInitiale));
  let secteurSelectionne: string = $state('');

  const contactsRegionaux = $derived(
    estCodeRegion(regionSelectionnee) ? contactsInitiaux?.regionaux[regionSelectionnee] : undefined
  );

  const contactSectoriel = $derived(
    estCodeSecteurContact(secteurSelectionne) ? contactsInitiaux?.sectoriels[secteurSelectionne] : undefined
  );

  let fragmentDeNavigation = $state(
    creeLeFragmentDeNavigation(untrack(() => (regionInitiale ? `#?region=${regionInitiale}` : undefined)))
  );

  const appliqueLesFiltres = () => {
    const parametreRegion = fragmentDeNavigation.extraisValeur('region', '');
    regionSelectionnee = estCodeRegion(parametreRegion) ? parametreRegion : '';
    const parametreSecteur = fragmentDeNavigation.extraisValeur('secteur', '');
    secteurSelectionne = estCodeSecteurContact(parametreSecteur) ? parametreSecteur : '';
  };

  $effect(() => appliqueLesFiltres());
  $effect(() => {
    fragmentDeNavigation.change('region', regionSelectionnee);
    fragmentDeNavigation.change('secteur', secteurSelectionne);
    fragmentDeNavigation.actualise();
  });

  const propriétésFilAriane: PropriétésFilAriane = { feuille: 'Contacts cyber' };
  const cheminCanonique = cheminDePage();
</script>

<Seo
  {cheminCanonique}
  titre={libelléRégion ? `Contacts ${libelléRégion}` : undefined}
  description={libelléRégion
    ? `Des contacts cyber de proximité ${libelléRégion} pour vous orienter et répondre à vos questions.`
    : undefined}
  donnéesStructurées={({ url }) => {
    const région = estCodeRegion(regionInitiale) && contactsInitiaux?.regionaux[regionInitiale];
    if (!région) {
      return { type: 'ContactPage', filAriane: propriétésFilAriane };
    }

    const contacts: PointDeContact[] = [];
    if (région.COT) {
      contacts.push({ '@type': 'ContactPoint', name: texte(région.COT.nom), email: région.COT.email });
    }
    if (région.CSIRT) {
      contacts.push({
        '@type': 'ContactPoint',
        name: texte(région.CSIRT.nom),
        email: région.CSIRT.email,
        telephone: région.CSIRT.telephone,
        url: urlAbsolue(région.CSIRT.siteWeb, url),
      });
    }
    if (région.campus) {
      contacts.push({
        '@type': 'ContactPoint',
        name: texte(région.campus.nom),
        email: région.campus.email,
        url: urlAbsolue(région.campus.siteWeb, url),
      });
    }
    contacts.push(
      ...(contactsInitiaux?.nationaux ?? []).map((contact): PointDeContact => ({
        '@type': 'ContactPoint',
        name: texte(contact.nom),
        description: texte(contact.description),
        email: contact.email,
        telephone: contact.téléphone,
        url: urlAbsolue(contact.lienPrincipal.href, url),
      }))
    );
    return {
      type: 'ContactPage',
      filAriane: propriétésFilAriane,
      liste: contacts.map((contact) => ({ name: contact.name, url: contact.url, item: contact })),
    };
  }}
/>

<Heros
  description="Des contacts cyber de proximité pour vous orienter et répondre à vos questions."
  format="banniere"
  {propriétésFilAriane}
  theme="clair"
  titre={libelléRégion ? `Contacts cyber ${libelléRégion}` : 'Contacts cyber'}
/>

{#snippet filtres()}
  <FiltresContacts bind:regionSelectionnee bind:secteurSelectionne />
{/snippet}

{#if !$profilStore}
  <FiltresMobile filtreActif={false}>
    {@render filtres()}
  </FiltresMobile>
{/if}

<div class="dsfr-container">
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
        <NoteInformation espacé />
        <img src="/assets/images/contacts-resultat-vide.svg" width="188" height="171" alt="" />
        <p class="invite">Sélectionnez une région ou un secteur d’activité depuis le menu de filtres.</p>
      </div>
    {/if}
  </div>
</div>

<style lang="scss">
  @use '../../../assets/styles/responsive' as *;
  @use '../../../assets/styles/grille' as *;

  * {
    box-sizing: border-box;
  }

  .dsfr-container {
    padding-block: 48px 72px;

    .contenu-section {
      display: flex;
      @include a-partir-de(md) {
        gap: 1.5rem;
      }
    }
  }

  h2 {
    margin: 0;
  }

  h2 {
    margin: 8px 0 0 0;
    font-size: 2rem;
    line-height: 2.5rem;
  }

  .contacts {
    display: flex;
    flex-direction: column;
    gap: 24px;

    &.centre {
      @include a-partir-de(lg) {
        max-width: taille-pour-colonnes(8);
        margin-left: auto;
        margin-right: auto;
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
