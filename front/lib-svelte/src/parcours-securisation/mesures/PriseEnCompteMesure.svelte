<script lang="ts">
  import axios from 'axios';
  import { untrack } from 'svelte';

  import { profilStore } from '@identification/profil.store';
  import Bouton from '@ui/Bouton.svelte';
  import Icone from '@ui/Icone.svelte';
  import Infobulle from '@ui/Infobulle.svelte';

  import { évènementsDuParcours } from '../evenementsDuParcours';
  import type { Mesure, PriseEnCompteRéponseApi } from './mesure';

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
        $profilStore?.parcoursSecurisation.parcoursActuel === 'complet' &&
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
      const nouvelleUrl =
        requete.has('source') && requete.get('source') === 'liste'
          ? '/parcours-complet#mesures'
          : `/modules/${mesure.idModule}`;
      window.location.href = nouvelleUrl;
      mesurePriseEnCompte = true;
    } finally {
      priseEnCompteEnCours = false;
    }
  };
</script>

{#if mesurePriseEnCompte}
  <div class="conteneur-pris-en-compte">
    <Icone nom="checkbox-circle-fill" taille="lg" />
    <p class="texte-article-lg">Mesure prise en compte</p>
  </div>
{:else}
  <div class="conteneur-non-pris-en-compte">
    <div class="aide">
      <Infobulle
        contenu="Une recommandation prise en compte signifie que vous avez compris son intérêt, vous avez identifié si elle est pertinente pour votre organisation et si c'est le cas, vous allez désormais faire en sorte de l'appliquer."
        id="tooltip"
      >
        <Bouton libelle="infobulle" idsDescription="tooltip" type="tertiaire-sans-bordure" preset="tooltip" />
      </Infobulle>
    </div>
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
  @use '../../../../assets/styles/responsive' as *;

  :global(#pied) {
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
    color: var(--text-default-success);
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
      color: var(--text-title-grey);
      margin-bottom: 0;
      font-weight: bold;
    }
  }
</style>
