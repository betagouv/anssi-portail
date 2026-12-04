<script lang="ts">
  import { envoyerReponses } from '@nis2-simulateur/simulateurNis2.api';
  import { quiScroll } from '@ui/quiScroll.attachment';

  import type { EtatQuestionnaire } from '../../../../../back/src/metier/nis2-simulateur/EtatQuestionnaire';
  import { evalueEligibilite } from '../../../../../back/src/metier/nis2-simulateur/questionnaire/evalueEligibilite';
  import SpecificationsCompletes from '../../../../../back/src/metier/nis2-simulateur/questionnaire/specifications-completes.csv?raw';
  import EtMaintenant from './et-maintenant/EtMaintenant.svelte';
  import PointsAttention from './PointsAttention.svelte';
  import TamponResultat from './TamponResultat.svelte';

  interface Props {
    reponses: EtatQuestionnaire;
  }

  let { reponses }: Props = $props();

  $effect(() => {
    envoyerReponses(reponses);
  });

  let { resultat } = $derived.by(() => evalueEligibilite(reponses, SpecificationsCompletes));
</script>

<div class="resultat" {@attach quiScroll}>
  <div class="section-haute">
    <TamponResultat {resultat} />
    <PointsAttention resumes={resultat.pointsAttention.resumes} precisions={resultat.pointsAttention.precisions} />
  </div>

  <EtMaintenant niveauDeRégulation={resultat.regulation} />

  {#if resultat.regulation === 'Regule'}
    <div class="ressources-utiles">
      <h2 class="fr-h5">Ressources utiles</h2>
      <div class="cartes">
        <dsfr-card
          title="Accéder à la liste d'exigences applicables à ReCyF (NIS&nbsp;2)"
          description="Découvrez la liste d'exigences applicables à ReCyF (NIS&nbsp;2) pour atteindre les objectifs de sécurité fixés par NIS&nbsp;2 ainsi que l'outil de comparaison de référentiels."
          hasDescription
          href="/nis2#exigences"
          enlarge="true"
        ></dsfr-card>
        <dsfr-card
          title="S'abonner à la Newsletter MesServicesCyber"
          description="Restez informé des dernières actualités de la directive NIS&nbsp;2 et autres actualités."
          hasDescription
          href="/abonnement-infolettre?adresseRetour=/nis2"
          enlarge="true"
        ></dsfr-card>
      </div>
    </div>
  {/if}
</div>

<style lang="scss">
  @use '../../../../assets/styles/responsive' as *;
  @use '../../../../assets/styles/grille' as *;

  .resultat {
    box-sizing: border-box;
    padding: 0 taille-pour-colonnes(1);
    margin: 0 auto;
    display: flex;
    flex-direction: column;

    @include a-partir-de(lg) {
      padding: 0;

      max-width: taille-pour-colonnes(8);
    }

    .section-haute {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
      padding: 2rem 0;
    }

    .ressources-utiles {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
      padding: 3rem 0;

      h2 {
        margin: 0;
      }

      .cartes {
        display: flex;
        flex-direction: column;
        gap: 1rem;

        dsfr-card {
          min-height: auto;
        }

        @include a-partir-de(lg) {
          flex-direction: row;
          justify-content: center;
          gap: 1.5rem;

          dsfr-card {
            width: 100%;
            max-width: 486px;
          }
        }
      }
    }
  }
</style>
