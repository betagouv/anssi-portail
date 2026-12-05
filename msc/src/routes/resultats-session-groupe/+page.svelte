<script lang="ts">
  import { getAbortSignal } from 'svelte';

  import axios from '@anssi-portail/axios';

  import RadarSessionGroupe from '$lib/mini-tests/maturite-cyber/RadarSessionGroupe.svelte';
  import type { ResultatSession } from '$lib/mini-tests/maturite-cyber/SessionGroupe';
  import { couleursDeNiveau, niveauxMaturite } from '$lib/niveaux-maturite/NiveauxMaturite.donnees';
  import type { PropriétésFilAriane } from '$lib/ui/filAriane';
  import GraphiqueAnneau from '$lib/ui/graphiques/GraphiqueAnneau.svelte';
  import LegendeAnneau from '$lib/ui/graphiques/LegendeAnneau.svelte';
  import Heros from '$lib/ui/Heros.svelte';
  import IllustrationDragonPasDeResultat from '$lib/ui/IllustrationDragonPasDeResultat.svelte';
  import Lien from '$lib/ui/Lien.svelte';

  import type { PageProps } from './$types';
  import LegendeRadarSessionGroupe from './LegendeRadarSessionGroupe.svelte';
  import TuilesMaturiteSessionGroupe from './TuilesMaturiteSessionGroupe.svelte';

  let { data }: PageProps = $props();
  let resultatsSessionGroupe = $derived(data.résultats);
  const serie = $derived(
    niveauxMaturite.map(({ id, label }) => ({ libelle: label, valeur: resultatsSessionGroupe?.resume[id].total ?? 0 }))
  );
  const seriesRadar = $derived.by(() => {
    const résumé = resultatsSessionGroupe?.resume;
    return résumé
      ? niveauxMaturite.map(({ id }) => ({ id, valeurs: résumé[id].moyennes, couleur: couleursDeNiveau[id] }))
      : [];
  });

  $effect(() => {
    const { code, résultats } = data;
    if (!code || !résultats) return;
    const url = '/api/sessions-groupe/' + encodeURIComponent(code) + '/resultats';
    const signal = getAbortSignal();
    let minuteur = setTimeout(recharge, 5000);
    async function recharge() {
      try {
        const réponse = await axios.get<ResultatSession>(url, { signal });
        if (!signal.aborted) resultatsSessionGroupe = réponse.data;
      } catch (erreur) {
        if (!signal.aborted) console.error('Actualisation des résultats de la session de groupe', erreur);
      } finally {
        if (!signal.aborted) minuteur = setTimeout(recharge, 5000);
      }
    }
    return () => clearTimeout(minuteur);
  });

  const propriétésFilAriane: PropriétésFilAriane = {
    parents: [
      {
        nom: 'Test de maturité cyber',
        lien: '/test-maturite/',
      },
    ],
    feuille: 'Session de groupe',
  };
</script>

<div id="resultats-session-groupe">
  <Heros
    description="Ce résultat nous permet de vous guider et de vous fournir les informations et les outils essentiels pour agir sur votre maturité cyber."
    format="banniere"
    {propriétésFilAriane}
    theme="clair"
    titre="Résultat de maturité cyber"
  />

  {#if resultatsSessionGroupe && resultatsSessionGroupe.nombreParticipants > 0}
    <dsfr-container>
      <div class="contenu-section">
        <h2>Les 5 niveaux de maturité cyber</h2>
        <TuilesMaturiteSessionGroupe />
        <Lien href="/niveaux-maturite" blank libelle="Les niveaux de maturité cyber"></Lien>
      </div>
    </dsfr-container>

    <dsfr-container>
      <div class="contenu-section">
        <h2>Répartition des niveaux de maturité cyber de cette session</h2>
        <div class="repartition-niveaux-maturite">
          <GraphiqueAnneau {serie} nomDeLaDonnee="Participants" />
          <LegendeAnneau {serie} />
        </div>
      </div>
    </dsfr-container>

    <dsfr-container>
      <div class="contenu-section repartition-reponses">
        <h2>Répartition des réponses</h2>
        <RadarSessionGroupe series={seriesRadar} />
        <LegendeRadarSessionGroupe />
        <div class="message-information texte-mention-xs">
          Le résultat obtenu est une évaluation indicative basée sur un modèle élaboré par l’ANSSI. La maturité cyber
          n’est pas une évaluation du niveau de sécurité des systèmes d’information d’une organisation mais de sa
          posture à l’égard des enjeux cyber.
        </div>
      </div>
    </dsfr-container>
  {:else}
    <dsfr-container>
      <div class="contenu-section contenu-sans-resultat">
        <IllustrationDragonPasDeResultat texteAlternatif="Pas encore de résultat soumis par les participants" />
        <h4>Encouragez vos participants à finaliser le test</h4>
        <p>
          Les résultats seront disponibles dès que les participants auront complété le test.<br /> Invitez-les à le finaliser.
        </p>
      </div>
    </dsfr-container>
  {/if}
</div>

<style lang="scss">
  @use '../../styles/responsive' as *;

  dsfr-container {
    padding: 48px 0 0;

    .contenu-section {
      display: flex;
      flex-direction: column;
      gap: 32px;
      padding-bottom: 48px;
      border-bottom: 1px solid var(--border-default-grey);
    }
  }

  h2 {
    margin: 0;
    font-size: 2rem;
    line-height: 2.5rem;
  }

  .repartition-niveaux-maturite {
    display: flex;
    align-items: center;
    justify-content: space-evenly;
    gap: 48px;
  }

  .repartition-reponses {
    h2 {
      margin-bottom: 32px;
    }
  }

  .message-information {
    padding: 24px 0;
    margin-bottom: 0;
  }

  .contenu-section {
    &.contenu-sans-resultat {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
      margin: 32px auto 72px;
      border-bottom: none;

      h4 {
        font-size: 1.5rem;
        line-height: 2rem;
        text-align: center;
        margin: 0;
      }

      p {
        text-align: center;
        margin: 0;
      }
    }
  }
</style>
