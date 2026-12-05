<script lang="ts">
  import { onMount } from 'svelte';
  import { cubicOut } from 'svelte/easing';
  import { Tween } from 'svelte/motion';

  import axios from '@anssi-portail/axios';

  import Bouton from '$lib/ui/Bouton.svelte';
  import EnteteAutonome from '$lib/ui/EnteteAutonome.svelte';
  import type { PropriétésFilAriane } from '$lib/ui/filAriane';
  import HerosRiche from '$lib/ui/HerosRiche.svelte';
  import Lien from '$lib/ui/Lien.svelte';
  import MotEnExergue from '$lib/ui/MotEnExergue.svelte';

  import CarrouselMaturite from './animation/CarrouselMaturite.svelte';

  interface Props {
    introFaite?: boolean;
    nombreOrganisations?: number;
    mode?: 'autonome';
    urlBase?: string;
  }

  let { introFaite = $bindable(false), nombreOrganisations, mode, urlBase = '' }: Props = $props();
  let enPause = $state(false);
  let nombreOrganisation = new Tween(0, {
    duration: 2000,
    easing: cubicOut,
  });
  const libelléPause = $derived(enPause ? 'Lancer les animations' : 'Mettre les animations en pause');

  const basculePause = () => {
    enPause = !enPause;
  };

  function debuteTeste() {
    introFaite = true;
  }

  onMount(async () => {
    if (nombreOrganisations !== undefined) return;
    const réponse = await axios.get<{ compteurs: { MaturiteCyber: number } }>(`${urlBase}/api/info-mini-tests`);
    nombreOrganisation.target = réponse.data.compteurs.MaturiteCyber;
  });

  const propriétésFilAriane: PropriétésFilAriane | undefined = $derived(
    mode === 'autonome'
      ? undefined
      : {
          parents: [{ nom: 'Faire le test !', lien: '/faire-le-test' }],
          feuille: 'Test de maturité cyber',
        }
  );
</script>

{#snippet herosRiche()}
  <HerosRiche
    description="La maturité cyber d’une organisation désigne son niveau global de prise en compte des risques cyber. Obtenez en 6 questions une évaluation indicative de la maturité cyber de votre organisation."
    {propriétésFilAriane}
    variante="cafe-creme"
    badges={[
      { label: '⏱️ 5 min.', accent: 'green-bourgeon' },
      {
        label: `🔥 +${nombreOrganisations ?? Math.round(nombreOrganisation.current / 100) * 100} organisations ont fait le test`,
        accent: 'green-bourgeon',
      },
    ]}
    class="avec-image-fond"
    tailleBadges="md"
    {urlBase}
  >
    {#snippet titreHtml()}
      Quelle est la <MotEnExergue motif="vague" couleur="macaron" {urlBase}>matu&shy;rité</MotEnExergue>
      <MotEnExergue motif="vague" couleur="macaron" petit {urlBase}>cyber</MotEnExergue> de votre organisa&shy;tion&#8239;?
    {/snippet}
    {#snippet illustration()}
      <div class="illustration-du-bandeau">
        <CarrouselMaturite {enPause} />
        <div class="controle-animation">
          <Bouton
            type="secondaire"
            icone={enPause ? 'play-circle-line' : 'pause-circle-line'}
            iconeSeule
            libelle={libelléPause}
            titre={libelléPause}
            surClic={basculePause}
          />
        </div>
      </div>
    {/snippet}
    {#snippet actions()}
      <div class="conteneur-actions">
        <Bouton libelle="Débuter le test" type="primaire" surClic={debuteTeste} taille="lg" />
        <Lien href={`${urlBase}/session-groupe`} icone="team-fill" libelle="Accéder à l’espace session en groupe" />
      </div>
    {/snippet}
    {#snippet mentionAdditionnelle()}
      Le résultat obtenu est une évaluation indicative basée sur un modèle élaboré par l’ANSSI.<br />
      La maturité cyber n’est pas une évaluation du niveau de sécurité des systèmes d’information d’une organisation mais
      de sa posture à l’égard des enjeux cyber.
    {/snippet}
  </HerosRiche>
{/snippet}

{#if mode === 'autonome'}
  <div class="entete">
    <dsfr-container>
      <EnteteAutonome {urlBase} />
    </dsfr-container>
    {@render herosRiche()}
  </div>
{:else}
  {@render herosRiche()}
{/if}

<style lang="scss">
  @use '../../../styles/responsive' as *;

  .entete {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    background-color: var(--brown-cafe-creme-975-75);
  }

  .illustration-du-bandeau {
    width: 100%;
  }

  .controle-animation {
    text-align: right;

    @media (prefers-reduced-motion: reduce) {
      display: none;
    }
  }

  .conteneur-actions {
    display: flex;
    flex-direction: column;
    gap: 16px;
    @include a-partir-de(lg) {
      gap: 32px;
      padding-bottom: 4rem;
    }
  }
</style>
