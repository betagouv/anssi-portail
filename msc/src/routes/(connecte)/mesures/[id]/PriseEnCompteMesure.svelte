<script lang="ts">
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  import { untrack } from 'svelte';

  import axios from '@anssi-portail/axios';

  import { évènementsDuParcours } from '$lib/parcours-securisation/evenementsDuParcours';
  import type { Mesure, PriseEnCompteRéponseApi } from '$lib/parcours-securisation/mesures/mesure';
  import { utiliseProfil } from '$lib/profils/profil.store';
  import Bouton from '$lib/ui/Bouton.svelte';

  type Props = {
    mesure: Mesure;
  };

  const { mesure }: Props = $props();
  let priseEnCompteEnCours = $state(false);
  let mesurePriseEnCompte = $state(untrack(() => mesure.estPriseEnCompte));
  const prendEnCompte = async () => {
    try {
      priseEnCompteEnCours = true;
      const reponse = await axios.put<PriseEnCompteRéponseApi>(`/api/mesures/${mesure.id}/prise-en-compte`);
      évènementsDuParcours.publieMesurePriseEnCompte();
      if (reponse.data.nombreTotalMesuresPrisesEnCompte === 1) {
        évènementsDuParcours.publiePremièreMesurePriseEnCompte();
      }
      if (
        $profil?.parcoursSecurisation.parcoursActuel === 'complet' &&
        reponse.data.nombreTotalMesuresPrisesEnCompte === 10
      ) {
        évènementsDuParcours.publieDixMesuresPrisesEnCompteParcoursComplet();
      }
      if (reponse.data.badgeCyberdépartDebloqué) {
        évènementsDuParcours.publieBadgeCyberdépartDébloqué();
      }
      if (reponse.data.parcoursCompletTerminé) {
        évènementsDuParcours.publieParcoursCompletTerminé();
      }
      if (reponse.data.moduleTerminé) {
        évènementsDuParcours.publieModuleTerminé();
      }
      const requete = new URLSearchParams(window.location.search);
      const destination =
        requete.get('source') === 'liste'
          ? resolve('/(connecte)/parcours-complet#mesures')
          : resolve('/(connecte)/modules/[id]', { id: String(mesure.idModule) });
      mesurePriseEnCompte = true;
      await goto(destination, { refreshAll: true });
    } finally {
      priseEnCompteEnCours = false;
    }
  };
  const profil = utiliseProfil();
</script>

{#if mesurePriseEnCompte}
  <div class="conteneur-pris-en-compte">
    <lab-anssi-icone nom="checkbox-circle-fill" taille="lg"></lab-anssi-icone>
    <p class="texte-article-lg">Mesure prise en compte</p>
  </div>
{:else}
  <div class="conteneur-non-pris-en-compte">
    <dsfr-tooltip
      class="aide"
      content="Une recommandation prise en compte signifie que vous avez compris son intérêt, vous avez identifié si elle est pertinente pour votre organisation et si c'est le cas, vous allez désormais faire en sorte de l'appliquer."
      id="tooltip"
      type="hover"
    >
      <Bouton libelle="infobulle" preset="tooltip" />
    </dsfr-tooltip>
    <p class="texte-article-lg">Cette mesure est-elle prise en compte&#8239;?</p>
    <div class="action">
      <Bouton
        desactive={priseEnCompteEnCours}
        etire={true}
        libelle="Prendre en compte"
        surClic={prendEnCompte}
        type="primaire"
      />
    </div>
  </div>
{/if}

<style lang="scss">
  @use '../../../../styles/responsive' as *;

  :global(dsfr-footer) {
    margin-bottom: 192px;
    @include a-partir-de(md) {
      margin-bottom: 0;
    }
  }

  .conteneur-non-pris-en-compte {
    display: flex;
    flex-direction: column;

    position: fixed;
    box-sizing: border-box;
    bottom: 0;
    left: 0;
    width: 100vw;
    background: var(--yellow-moutarde-925-125);
    z-index: calc(var(--centre-aide-z-index) - 1);
    padding: 8px 8px 32px;

    @include a-partir-de(md) {
      position: sticky;
      width: auto;
      top: 0;
      margin-left: 1rem;
      margin-top: 2.5rem;
    }

    .aide {
      align-self: flex-end;
    }

    .texte-article-lg {
      font-weight: bold;
      color: var(--text-title-grey);
      margin-inline: 16px;
    }

    .action {
      display: flex;
      flex-direction: column;
      margin-inline: 16px;
    }
  }

  .conteneur-pris-en-compte {
    align-items: center;
    background-color: var(--background-contrast-success);
    color: var(--text-title-grey);
    display: flex;
    gap: 12px;
    margin-bottom: 32px;
    padding: 1.5rem;

    @include a-partir-de(md) {
      flex-direction: column;
      margin-left: 1rem;
      margin-top: 2.5rem;
      .texte-article-lg {
        text-align: center;
      }
    }

    p {
      margin-bottom: 0;
      font-weight: bold;
    }

    lab-anssi-icone {
      color: var(--text-default-success);
    }
  }
</style>
