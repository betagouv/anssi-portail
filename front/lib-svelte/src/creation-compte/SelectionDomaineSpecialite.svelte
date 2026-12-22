<script lang="ts">
  import ChampTexte from '@ui/ChampTexte.svelte';
  import SelectionMultiple from '@ui/SelectionMultiple.svelte';

  const domaines = [
    { id: 'RSSI', libelle: 'Cybersécurité / SSI' },
    { id: 'DSI', libelle: 'Numérique et systèmes d’information' },
    { id: 'METIER', libelle: 'Direction métier' },
    { id: 'DPO', libelle: 'Protection des données' },
    { id: 'JURI', libelle: 'Juridique' },
    { id: 'RISQ', libelle: 'Gestion des risques' },
    { id: 'DG', libelle: 'Direction générale' },
    { id: 'autre', libelle: 'Autre' },
  ];

  type Props = {
    id: string;
    valeurs: string[];
    requis?: boolean;
    enErreur?: boolean;
  };

  const elementsSelectionnables = domaines.map((d) => ({ ...d, valeur: d.id }));

  let { id, valeurs = $bindable(), requis = false, enErreur }: Props = $props();
  let autreDomaine = $state<string>('');
  let elementsSelectionnes = $state(valeurs);

  const afficheAutre = $derived(elementsSelectionnes.includes('autre'));
  let messageErreur = $derived(enErreur ? 'Veuillez saisir un domaine de spécialité.' : undefined);

  $effect(() => {
    valeurs = [...elementsSelectionnes.filter((e) => e !== 'autre'), ...(afficheAutre ? [autreDomaine] : '')];
  });
</script>

<div class="conteneur-selection-domaine-specialite">
  <SelectionMultiple
    {id}
    libelle=""
    aideSaisie="Sélectionner un domaine de spécialité"
    options={elementsSelectionnables}
    valeurs={elementsSelectionnes}
    surChangement={(valeurs) => (elementsSelectionnes = valeurs)}
    {messageErreur}
    statut={enErreur ? 'error' : undefined}
  />
  {#if afficheAutre}
    <ChampTexte
      id="autreDomaine"
      libelle="Merci de préciser votre domaine de spécialité"
      messageErreur="La précision du domaine de spécialité est obligatoire. Veuillez la renseigner."
      nom="autreDomaine"
      {requis}
      bind:valeur={autreDomaine}
    />
  {/if}
</div>
