<script lang="ts" module>
  export type IdéeReçue = {
    idQuestion: string;
    idéeReçue: {
      emoji: string;
      texte: string;
    };
    réponse: string;
    explications: string[];
    source: string;
    idéeReçueEstVraie: boolean;
  };
</script>

<script lang="ts">
  import axios from 'axios';
  import { onMount } from 'svelte';
  import { v7 as uuidv7 } from 'uuid';

  import { Seo } from '@plateforme/seo';
  import { publieRéponseQuestionnaireVraiFaux } from '@passerelles/mini-tests/publicationReponses';
  import { référence } from '@seo/donneesStructurees';
  import EnteteAutonome from '@ui/EnteteAutonome.svelte';
  import { fabriqueFilAriane } from '@ui/filAriane';
  import FilAriane from '@ui/FilAriane.svelte';

  import Question from './question/Question.svelte';
  import ReponseVraiFaux from './ReponseVraiFaux.svelte';
  import ScoreFinalQuizVraiFaux from './ScoreFinalQuizVraiFaux.svelte';

  let { urlBase = '', mode: modeWebc }: { urlBase?: string; mode?: 'autonome' } = $props();

  const idCorrélation = uuidv7();
  let mode: 'question' | 'bonne-réponse' | 'mauvaise-réponse' | 'score-final' = $state('question');

  const afficheIdéeReçueSuivante = () => {
    mode = 'question';
    indexIdéeReçue = indexIdéeReçue + 1;
  };

  let voteAuClavier = $state(false);

  const afficheRéponse = async (réponseDonnée: boolean) => {
    // Lu avant le changement d'affichage : le bouton de vote a encore le focus
    voteAuClavier = document.activeElement?.matches(':focus-visible') ?? false;
    const réponseCorrecte = idéeReçueCourante.idéeReçueEstVraie === réponseDonnée;
    mode = réponseCorrecte ? 'bonne-réponse' : 'mauvaise-réponse';
    réponses.push(réponseCorrecte);
    const nombreDeBonnesRéponses = réponses.filter((r) => r).length;

    await publieRéponseQuestionnaireVraiFaux(
      {
        idCorrélation,
        idQuestion: idéeReçueCourante.idQuestion,
        réponseUtilisateur: réponseDonnée,
        score: `${nombreDeBonnesRéponses}/6`,
      },
      urlBase ? { urlBase } : undefined
    );
  };

  const obtenirScore = () => {
    mode = 'score-final';
  };

  let indexIdéeReçue = $state(0);
  let idéesReçues: IdéeReçue[] = $state([]);
  let réponses: boolean[] = $state([]);

  onMount(async () => {
    const réponse = await axios.get(`${urlBase}/api/mini-tests/vrai-faux`);
    idéesReçues = réponse.data;
  });

  const idéeReçueCourante = $derived(idéesReçues[indexIdéeReçue]);
  const propriétésFilAriane = {
    feuille: 'Cyber&shy;attaques&nbsp;: saurez-vous démêler le vrai du faux&nbsp;?',
    parents: [{ nom: 'Faire le test !', lien: '/faire-le-test' }],
  };
</script>

<Seo
  donnéesStructurées={({ url }) => ({
    type: 'WebPage',
    filAriane: propriétésFilAriane,
    entitéPrincipale: référence(url, 'mainentity', '/vrai-faux'),
  })}
/>

{#if modeWebc !== 'autonome'}
  <dsfr-container class={mode}>
    <FilAriane segments={fabriqueFilAriane(propriétésFilAriane)} />
  </dsfr-container>
{/if}

{#if mode === 'score-final'}
  <ScoreFinalQuizVraiFaux {réponses} {urlBase} mode={modeWebc} />
{:else}
  <dsfr-container class={mode}>
    <div class="conteneur-extensible">
      {#if modeWebc === 'autonome'}
        <EnteteAutonome {urlBase} />
      {/if}
      <h1 class="fr-h6">Cyber&shy;attaques&nbsp;: saurez-vous démêler le vrai du faux&#8239;?</h1>

      {#if idéeReçueCourante}
        {#if mode === 'question'}
          <Question
            question={idéeReçueCourante.idéeReçue.texte}
            {indexIdéeReçue}
            nombreIdéesReçues={idéesReçues.length}
            emoji={idéeReçueCourante.idéeReçue.emoji}
            surVoteVrai={() => afficheRéponse(true)}
            surVoteFaux={() => afficheRéponse(false)}
            mode={modeWebc}
            focusSurFaux={indexIdéeReçue > 0}
          />
        {:else}
          <ReponseVraiFaux
            {mode}
            {indexIdéeReçue}
            idéeReçue={idéeReçueCourante}
            nombreIdéesReçues={idéesReçues.length}
            suivant={afficheIdéeReçueSuivante}
            {obtenirScore}
            {voteAuClavier}
          />
        {/if}
      {/if}
    </div>
  </dsfr-container>
{/if}

<style lang="scss">
  @use '../../../../../assets/styles/responsive' as *;

  dsfr-container {
    display: flex;
    background-color: var(--background-alt-blue-france);
    flex-direction: column;

    h1 {
      text-align: center;
      margin-bottom: 2rem;
    }

    &.bonne-réponse {
      background-color: var(--success-975-75);
    }

    &.mauvaise-réponse {
      background-color: var(--error-975-75);
    }

    &.score-final {
      background-color: var(--background-default-grey);
    }
  }

  .conteneur-extensible {
    display: flex;
    flex-direction: column;
    min-height: calc(100dvh - 165px - 68px); // 165px correspond au header, 68px correspond au fil d'Ariane

    @include a-partir-de(md) {
      min-height: initial;
    }
  }
</style>
