<script lang="ts">
  import ChampTexte from '@ui/ChampTexte.svelte';
  import SelecteurSimple from '@ui/formulaire/SelecteurSimple.svelte';

  import ChampTexteLong from '../../ui/ChampTexteLong.svelte';
  import CarteFormulaire from '../composants/CarteFormulaire.svelte';
  import ListeCasesACocher from '../composants/ListeCasesACocher.svelte';
  import type { DonnéesPssi, FréquenceRévision } from '../etat/etatPssi.types';

  type Props = {
    données: DonnéesPssi;
  };

  const { données }: Props = $props();

  const fréquences: { libelle: string; valeur: FréquenceRévision }[] = [
    { libelle: 'Au moins une fois par an', valeur: 'annuelle' },
    { libelle: 'Tous les six mois', valeur: 'semestrielle' },
    { libelle: 'Tous les trois mois', valeur: 'trimestrielle' },
  ];
</script>

<p class="introduction">Précisez comment diffuser et mettre à jour la PSSI, puis renseignez son approbation.</p>

<CarteFormulaire titre="Diffusion">
  <p class="introduction-carte">
    Précisez à qui la PSSI est diffusée, par quels moyens et comment vous vérifiez qu’elle est connue.
  </p>
  <ChampTexteLong
    id="diffusion-destinataires"
    libelle="Destinataires"
    sousTitre="Indiquez les personnes ou catégories de personnes qui reçoivent la PSSI."
    aideSaisie="Ex.&nbsp;: ensemble du personnel, prestataires intervenant sur le système d’information"
    lignes={2}
    bind:valeur={données.diffusion.destinataires}
  />
  <ChampTexteLong
    id="diffusion-moyens"
    libelle="Moyens de diffusion"
    sousTitre="Indiquez où et comment la PSSI est mise à disposition."
    aideSaisie="Ex.&nbsp;: publication sur l’intranet, remise aux nouveaux arrivants"
    lignes={2}
    bind:valeur={données.diffusion.moyens}
  />
  <ChampTexteLong
    id="diffusion-preuve"
    libelle="Preuve de prise de connaissance"
    sousTitre="Indiquez comment vous vérifiez que la PSSI est connue des destinataires."
    aideSaisie="Ex.&nbsp;: accusé de lecture signé, émargement lors de la session de sensibilisation"
    lignes={2}
    bind:valeur={données.diffusion.preuve}
  />
</CarteFormulaire>

<CarteFormulaire titre="Revue et mise à jour">
  <div class="deux-colonnes">
    <SelecteurSimple
      id="revue-frequence"
      libelle="Fréquence de révision"
      options={fréquences}
      bind:valeurSelectionnee={données.revue.fréquence}
    />
    <ChampTexte
      id="revue-responsable"
      nom="revue-responsable"
      libelle="Responsable de la mise à jour"
      aideSaisie="Ex.&nbsp;: le référent SSI"
      bind:valeur={données.revue.responsable}
    />
  </div>
  <ListeCasesACocher
    taille="sm"
    id="evenements-revue"
    légende="Sélectionnez les événements qui déclenchent une révision"
    aide="Ces événements entraînent une révision sans attendre la prochaine échéance."
    aideSaisie="Ex.&nbsp;: changement de prestataire informatique"
    libelléAjout="Ajouter un événement"
    libelléNouveau="Nouvel événement"
    bind:éléments={données.revue.événements}
  />
</CarteFormulaire>

<CarteFormulaire titre="Approbation de la PSSI">
  <div class="trois-colonnes">
    <ChampTexte
      id="approbation-version"
      nom="approbation-version"
      libelle="Version"
      aideSaisie="Ex.&nbsp;: 1.0"
      bind:valeur={données.approbation.version}
    />
    <ChampTexte
      id="approbation-date"
      nom="approbation-date"
      libelle="Date d'approbation"
      type="date"
      bind:valeur={données.approbation.date}
    />
    <ChampTexte
      id="approbation-lieu"
      nom="approbation-lieu"
      libelle="Lieu d’approbation"
      bind:valeur={données.approbation.lieu}
    />
  </div>
</CarteFormulaire>

<style lang="scss">
  @use '../../../../assets/styles/responsive.scss' as *;

  :global(#input-group-diffusion-destinataires),
  :global(#input-group-diffusion-moyens) {
    margin-bottom: 0;
  }

  .introduction,
  .introduction-carte {
    margin: 0;
  }

  .introduction {
    font-weight: bold;
  }

  .deux-colonnes,
  .trois-colonnes {
    display: grid;
    gap: 16px;
    grid-template-columns: minmax(0, 1fr);
  }

  .deux-colonnes {
    @include a-partir-de(md) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  .trois-colonnes {
    @include a-partir-de(md) {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }
</style>
