<script lang="ts">
  import { DsfrContainer } from '@lab-anssi/ui-kit';

  import { initialiseFavorisDePage } from '$lib/favoris/favorisDePage.svelte';
  import Lien from '$lib/ui/Lien.svelte';

  import type { PageProps } from './$types';
  import AutresRessources from './AutresRessources.svelte';
  import Contacts from './contacts/Contacts.svelte';
  import Favoris from './Favoris.svelte';
  import Financements from './Financements.svelte';
  import Parcours from './parcours/Parcours.svelte';
  import TestsCyber from './tests-cyber/TestsCyber.svelte';

  const { data }: PageProps = $props();

  const favoris = initialiseFavorisDePage(() => data.itemsFavoris.map((item) => item.id));
  const itemsFavoris = $derived(data.itemsFavoris.filter((item) => $favoris.includes(item.id)));
</script>

<div id="tableau-de-bord">
  <div class="conteneur-externe">
    <DsfrContainer>
      <div class="conteneur-interne">
        <h1>Bonjour {data.profil?.prenom},</h1>

        <Parcours
          parcours={data.profil?.parcoursSecurisation.parcoursActuel}
          cyberdépart={data.cyberdépart}
          parcoursComplet={data.parcoursComplet}
        />

        <Contacts
          contactSectoriel={data.contactSectoriel}
          contactsRégionaux={data.contactsRégionaux}
          contactsNationaux={data.contactsNationaux}
        />

        <Financements financements={data.financements} />

        <TestsCyber réalisationMiniTests={data.réalisationMiniTests} pourcentageNiveau={data.pourcentageNiveau} />

        <Favoris {itemsFavoris} />

        <AutresRessources />

        <Lien libelle="Haut de page" href="#" taille="md" icone="arrow-up-fill" />
      </div>
    </DsfrContainer>
  </div>
</div>

<style lang="scss">
  h1 {
    margin: 0;
  }
  .conteneur-externe {
    padding: 4.5rem 0;
    background-color: var(--background-alt-beige-gris-galet, #f9f6f2);

    .conteneur-interne {
      display: flex;
      flex-direction: column;
      gap: 3rem;
    }
  }
</style>
