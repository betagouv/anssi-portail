<script lang="ts">
  import Etapier from '@ui/Etapier.svelte';
  import GroupeDeBoutonsRadio from '@ui/GroupeDeBoutonsRadio.svelte';

  import type {
    TrancheBilanFinancier,
    TrancheChiffreAffaire,
    TrancheNombreEmployes,
  } from '../../../../../back/src/metier/nis2-simulateur/ChampsSimulateur.definitions';
  import Etape from './Etape.svelte';
  import PrecedentSuivant from './PrecedentSuivant.svelte';
  import { TitresEtapes } from './TitresEtapes';

  function doitDemanderBilanFinancier(nombre: TrancheNombreEmployes, ca: TrancheChiffreAffaire): boolean {
    if (nombre === 'petit' && (ca === 'moyen' || ca === 'grand')) return true;
    if (nombre === 'moyen' && ca === 'grand') return true;

    return false;
  }

  interface Props {
    onsuivant: (reponse: {
      nombre: TrancheNombreEmployes;
      chiffreAffaire: TrancheChiffreAffaire;
      bilanFinancier?: TrancheBilanFinancier;
    }) => void;
  }

  let { onsuivant }: Props = $props();

  let nombre: TrancheNombreEmployes | undefined = $state();
  let chiffreAffaire: TrancheChiffreAffaire | undefined = $state();
  let bilanFinancier: TrancheBilanFinancier | undefined = $state();

  const choisisNombre = (valeur: TrancheNombreEmployes | undefined) => {
    nombre = valeur;
    bilanFinancier = undefined;
  };
  const choisisChiffreAffaire = (valeur: TrancheChiffreAffaire | undefined) => {
    chiffreAffaire = valeur;
    bilanFinancier = undefined;
  };

  const valide = () => {
    onsuivant({
      nombre: nombre!,
      chiffreAffaire: chiffreAffaire!,
      bilanFinancier,
    });
  };
</script>

<Etape>
  <Etapier
    titreEtapeCourante={TitresEtapes['tailleEntitePrivee']}
    etapeCourante={4}
    nombreEtapes={6}
    cacheTitreEtapeSuivante
  />

  <p>Quelles sont les caractéristiques clés de votre entité</p>

  <GroupeDeBoutonsRadio
    légende="Nombre d’employés (équivalents temps plein)"
    radios={[
      { libellé: '1 à 49', id: 'radio-a-1', valeur: 'petit' as const },
      { libellé: '50 à 249', id: 'radio-a-2', valeur: 'moyen' as const },
      { libellé: '≥ 250', id: 'radio-a-3', valeur: 'grand' as const },
    ]}
    bind:valeur={() => nombre, choisisNombre}
  />

  <GroupeDeBoutonsRadio
    légende="Chiffre d’affaires annuel de l'année passée"
    radios={[
      {
        libellé: '< 10 millions €',
        id: 'radio-b-1',
        valeur: 'petit' as const,
      },
      {
        libellé: '10 à 50 millions €',
        id: 'radio-b-2',
        valeur: 'moyen' as const,
      },
      {
        libellé: '≥ 50 millions €',
        id: 'radio-b-3',
        valeur: 'grand' as const,
      },
    ]}
    bind:valeur={() => chiffreAffaire, choisisChiffreAffaire}
  />

  {#if nombre && chiffreAffaire && doitDemanderBilanFinancier(nombre, chiffreAffaire)}
    <GroupeDeBoutonsRadio
      légende="Bilan financier annuel de l'année passée"
      radios={[
        {
          libellé: '< 10 millions €',
          id: 'radio-c-1',
          valeur: 'petit' as const,
        },
        {
          libellé: '10 à 43 millions €',
          id: 'radio-c-2',
          valeur: 'moyen' as const,
        },
        {
          libellé: '≥ 43 millions €',
          id: 'radio-c-3',
          valeur: 'grand' as const,
        },
      ]}
      bind:valeur={bilanFinancier}
    />
  {/if}

  <PrecedentSuivant
    message="Sélectionnez une réponse pour chaque critère"
    onsuivant={valide}
    suivantdisabled={nombre === undefined ||
      chiffreAffaire === undefined ||
      (doitDemanderBilanFinancier(nombre, chiffreAffaire) && bilanFinancier === undefined)}
  />
</Etape>
