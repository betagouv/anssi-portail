<script lang="ts">
  import { Reactions } from '@lab-anssi/ui-kit';
  import { onMount } from 'svelte';

  import axios from '@anssi-portail/axios';

  type Props = {
    clé: string;
    cible: string;
    urlDeBase: string;
    réactions: Record<string, number>;
    variant?: 'tertiaire' | 'tertiaire-sans-bordure';
  };
  let { clé, cible, urlDeBase, réactions, variant = 'tertiaire' }: Props = $props();

  const id = $props.id();
  let conteneur: HTMLDivElement;
  let monté = $state(false);
  onMount(() => {
    // Le kit donne le même identifiant au popover de chaque carte.
    const bouton = conteneur.querySelector<HTMLButtonElement>('button[popovertarget]');
    const popover = conteneur.querySelector<HTMLElement>('[popover]');
    if (bouton && popover) {
      popover.id = id + '-popover';
      bouton.setAttribute('popovertarget', popover.id);
    }
    monté = true;
  });

  let reactions = $derived(
    ['❤️', '🔥', '👍'].map((typeReaction) => ({
      id: typeReaction,
      emoji: typeReaction,
      compteur: réactions[typeReaction] ?? 0,
      actif: monté && localStorage.getItem(`${clé}_${typeReaction}`) === 'true',
    }))
  );

  const metAJourRéactions = () => {
    réactions = reactions.reduce(
      (acc, reaction) => {
        acc[reaction.id] = reaction.compteur;
        return acc;
      },
      {} as Record<string, number>
    );
  };

  const ajouteReaction = async (id: string) => {
    reactions = reactions.map((reaction) => ({
      ...reaction,
      compteur: reaction.id === id ? reaction.compteur + 1 : reaction.compteur,
      actif: reaction.id === id ? true : reaction.actif,
    }));
    localStorage.setItem(`${clé}_${id}`, 'true');
    metAJourRéactions();
    const url = `${urlDeBase.replace(/\/$/u, '')}/${cible}/${id}`;
    await axios.post(url);
  };

  const supprimeReaction = async (id: string) => {
    reactions = reactions.map((reaction) => ({
      ...reaction,
      compteur: reaction.id === id ? reaction.compteur - 1 : reaction.compteur,
      actif: reaction.id === id ? false : reaction.actif,
    }));
    localStorage.removeItem(`${clé}_${id}`);
    metAJourRéactions();
    const url = `${urlDeBase.replace(/\/$/u, '')}/${cible}/${id}`;
    await axios.delete(url);
  };
</script>

<div class="reactions" bind:this={conteneur}>
  <Reactions
    tooltipTexte="Ajouter une réaction"
    tooltipId={id}
    {variant}
    {reactions}
    onajouteReaction={ajouteReaction}
    onsupprimeReaction={supprimeReaction}
  ></Reactions>
</div>

<style lang="scss">
  .reactions {
    padding: 6px;
  }
</style>
