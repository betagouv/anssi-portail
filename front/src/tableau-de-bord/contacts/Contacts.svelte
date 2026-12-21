<script lang="ts">
  import axios from 'axios';
  import { onMount } from 'svelte';

  import { calculeCodeSecteurContact } from '@anssi-portail/contacts-sectoriels';

  import CarteContactCampus from '@contacts/CarteContactCampus.svelte';
  import CarteContactCOT from '@contacts/CarteContactCOT.svelte';
  import CarteContactCSIRT from '@contacts/CarteContactCSIRT.svelte';
  import CarteContactNational from '@contacts/CarteContactNational.svelte';
  import CarteContactSectoriel from '@contacts/CarteContactSectoriel.svelte';
  import {
    estCodeRegion,
    type ContactNational,
    type ContactSectoriel,
    type ContactsInitiaux,
    type ContactsRegionaux,
  } from '@contacts/contacts.type';
  import { profilStore } from '@identification/profil.store';
  import Onglets from '@ui/Onglets.svelte';

  import TitreDeSection from '../TitreDeSection.svelte';
  import CarteContactTableauDeBord from './CarteContactTableauDeBord.svelte';
  import PanneauContacts from './PanneauContacts.svelte';

  let contactsInitiaux = $state<ContactsInitiaux>();

  onMount(async () => {
    try {
      const { data } = await axios.get<ContactsInitiaux>('/api/contacts');
      contactsInitiaux = data;
    } catch {
      contactsInitiaux = undefined;
    }
  });

  const codeSecteur = $derived(calculeCodeSecteurContact($profilStore?.codeActivite));
  const contactSectoriel: ContactSectoriel | undefined = $derived(
    codeSecteur ? contactsInitiaux?.sectoriels[codeSecteur] : undefined
  );

  const codeRégion = $derived($profilStore?.codeRegion);
  const contactsRégionaux: ContactsRegionaux | undefined = $derived(
    codeRégion && estCodeRegion(codeRégion) ? contactsInitiaux?.regionaux[codeRégion] : undefined
  );
  const contactCOT: ContactsRegionaux['COT'] = $derived(contactsRégionaux?.COT);
  const contactCampus: ContactsRegionaux['campus'] = $derived(contactsRégionaux?.campus);
  const contactCSIRT: ContactsRegionaux['CSIRT'] = $derived(contactsRégionaux?.CSIRT);
  const nombreContactsRégionaux = $derived(
    [contactCOT, contactCSIRT, contactCampus].filter((prédicat) => !!prédicat).length
  );

  const contactsNationaux: ContactNational[] = $derived(contactsInitiaux?.nationaux ?? []);

  let indexOngletActif = $derived(contactSectoriel ? 0 : nombreContactsRégionaux > 0 ? 1 : 2);
</script>

<div class="contacts">
  <TitreDeSection libellé="Les contacts cyber pour vous guider" icône="customer-service-line" />

  {#snippet libelléSectoriels()}
    Contacts sectoriels <span class={['tab-tag', { actif: indexOngletActif === 0 }]}>
      <span>{contactSectoriel ? 1 : 0}</span>
    </span>
  {/snippet}
  {#snippet libelléRégionaux()}
    Contacts régionaux <span class={['tab-tag', { actif: indexOngletActif === 1 }]}>
      <span>{nombreContactsRégionaux}</span>
    </span>
  {/snippet}
  {#snippet libelléNationaux()}
    Contacts nationaux <span class={['tab-tag', { actif: indexOngletActif === 2 }]}>
      <span>{contactsNationaux.length}</span>
    </span>
  {/snippet}
  {#snippet panneauSectoriels()}
    <PanneauContacts aucunRésultat={!contactSectoriel} messageAucunRésultat="Aucun contact sectoriel disponible.">
      {#if contactSectoriel}
        <CarteContactSectoriel modèle={CarteContactTableauDeBord} contact={contactSectoriel} />
      {/if}
    </PanneauContacts>
  {/snippet}
  {#snippet panneauRégionaux()}
    <PanneauContacts
      aucunRésultat={nombreContactsRégionaux == 0}
      messageAucunRésultat="Aucun contact régional disponible."
    >
      {#if contactsRégionaux && contactCOT}
        <CarteContactCOT
          modèle={CarteContactTableauDeBord}
          contact={contactCOT}
          désignation={contactsRégionaux.designation}
        />
      {/if}
      {#if contactCSIRT}
        <CarteContactCSIRT modèle={CarteContactTableauDeBord} contact={contactCSIRT} />
      {/if}
      {#if contactCampus}
        <CarteContactCampus modèle={CarteContactTableauDeBord} contact={contactCampus} />
      {/if}
    </PanneauContacts>
  {/snippet}
  {#snippet panneauNationaux()}
    <PanneauContacts
      aucunRésultat={contactsNationaux.length == 0}
      messageAucunRésultat="Aucun contact national disponible."
      colonnesMax={2}
    >
      {#each contactsNationaux as contactNational (contactNational.nom)}
        <CarteContactNational modèle={CarteContactTableauDeBord} contact={contactNational} />
      {/each}
    </PanneauContacts>
  {/snippet}
  <Onglets
    bind:indexActif={indexOngletActif}
    onglets={[
      { id: 'sectoriels', libellé: libelléSectoriels, contenu: panneauSectoriels },
      { id: 'régionaux', libellé: libelléRégionaux, contenu: panneauRégionaux },
      { id: 'nationaux', libellé: libelléNationaux, contenu: panneauNationaux },
    ]}
  />
</div>

<style lang="scss">
  .contacts {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;

    .tab-tag {
      margin-inline-start: 0.25rem;
      display: inline-grid;
      width: 1.2rem;
      height: 1.2rem;
      border-radius: 50%;
      vertical-align: middle;
      font-size: 0.75rem;
      font-weight: 400;
      line-height: 1.2rem;
      color: var(--text-action-high-grey, #161616);
      background: var(--background-default-grey, #fff);

      &.actif {
        color: var(--text-inverted-grey, #fff);
        background: var(--background-active-blue-france, #000091);
      }

      > span {
        transform: translateY(-1px);
      }
    }
  }
</style>
