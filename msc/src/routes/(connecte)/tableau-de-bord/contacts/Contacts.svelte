<script lang="ts">
  import { DsfrTabs } from '@lab-anssi/ui-kit';
  import { onMount, type ComponentProps } from 'svelte';

  import axios from '@anssi-portail/axios';
  import { calculeCodeSecteurContact } from '@anssi-portail/contacts-sectoriels';

  import CarteContactCampus from '$lib/contacts/CarteContactCampus.svelte';
  import CarteContactCOT from '$lib/contacts/CarteContactCOT.svelte';
  import CarteContactCSIRT from '$lib/contacts/CarteContactCSIRT.svelte';
  import CarteContactNational from '$lib/contacts/CarteContactNational.svelte';
  import CarteContactSectoriel from '$lib/contacts/CarteContactSectoriel.svelte';
  import {
    estCodeRegion,
    type ContactNational,
    type ContactSectoriel,
    type ContactsInitiaux,
    type ContactsRegionaux,
  } from '$lib/contacts/contacts.type';
  import { profilStore } from '$lib/stores/profil.store';

  import TitreDeSection from '../TitreDeSection.svelte';
  import CarteContactTableauDeBord from './CarteContactTableauDeBord.svelte';
  import PanneauContacts from './PanneauContacts.svelte';

  const tabs: ComponentProps<typeof DsfrTabs>['tabs'] = ['sectoriels', 'régionaux', 'nationaux'].map((id) => ({
    id,
    label: '',
    content: '',
  }));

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

  let indexTabActivée = $derived(contactSectoriel ? 0 : nombreContactsRégionaux > 0 ? 1 : 2);

  const surChangementDeTab = ({ detail }: { detail: { index: number } }) => {
    indexTabActivée = detail.index;
  };
</script>

<div class="contacts">
  <TitreDeSection libellé="Les contacts cyber pour vous guider" icône="customer-service-line" />

  <dsfr-tabs {tabs} active-tab-index={indexTabActivée} ontabchanged={surChangementDeTab}>
    <div slot="tab-1">
      Contacts sectoriels <span class="tab-tag" class:actif={indexTabActivée === 0}>
        <span>{contactSectoriel ? 1 : 0}</span>
      </span>
    </div>
    <div slot="tab-2">
      Contacts régionaux <span class="tab-tag" class:actif={indexTabActivée === 1}>
        <span>{nombreContactsRégionaux}</span>
      </span>
    </div>
    <div slot="tab-3">
      Contacts nationaux <span class="tab-tag" class:actif={indexTabActivée === 2}>
        <span>{contactsNationaux.length}</span>
      </span>
    </div>
    <div slot="panel-1">
      <PanneauContacts aucunRésultat={!contactSectoriel} messageAucunRésultat="Aucun contact sectoriel disponible.">
        {#if contactSectoriel}
          <CarteContactSectoriel modèle={CarteContactTableauDeBord} contact={contactSectoriel} />
        {/if}
      </PanneauContacts>
    </div>
    <div slot="panel-2">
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
    </div>
    <div slot="panel-3">
      <PanneauContacts
        aucunRésultat={contactsNationaux.length == 0}
        messageAucunRésultat="Aucun contact national disponible."
        colonnesMax={2}
      >
        {#each contactsNationaux as contactNational (contactNational.nom)}
          <CarteContactNational modèle={CarteContactTableauDeBord} contact={contactNational} />
        {/each}
      </PanneauContacts>
    </div>
  </dsfr-tabs>
</div>

<style lang="scss">
  .contacts {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;

    .tab-tag {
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
