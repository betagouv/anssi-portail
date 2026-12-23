<script lang="ts">
  import Etapier from '@ui/Etapier.svelte';
  import GroupeDeBoutonsRadio from '@ui/GroupeDeBoutonsRadio.svelte';

  import type { DesignationOperateurServicesEssentiels } from '../../../../../back/src/metier/nis2-simulateur/ChampsSimulateur.definitions';
  import Etape from './Etape.svelte';
  import PrecedentSuivant from './PrecedentSuivant.svelte';
  import { TitresEtapes } from './TitresEtapes';

  interface Props {
    onsuivant: (reponse: DesignationOperateurServicesEssentiels) => void;
  }

  let { onsuivant }: Props = $props();

  export const options = [
    { libellé: 'Oui', id: 'radio-oui', valeur: 'oui' as const },
    { libellé: 'Non', id: 'radio-non', valeur: 'non' as const },
    { libellé: 'Ne sais pas', id: 'radio-nsp', valeur: 'nsp' as const },
  ];

  let reponse: DesignationOperateurServicesEssentiels | undefined = $state();

  const valide = () => {
    onsuivant(reponse!);
  };
</script>

<Etape>
  <Etapier
    titreEtapeCourante={TitresEtapes['designationOperateurServicesEssentiels']}
    etapeCourante={1}
    nombreEtapes={6}
    cacheTitreEtapeSuivante
  />

  <GroupeDeBoutonsRadio
    légende="Avez-vous été désigné opérateur de services essentiels (OSE) au titre de NIS 1&#8239;?"
    radios={options}
    bind:valeur={reponse}
  />

  <PrecedentSuivant
    message="Sélectionnez une réponse"
    onsuivant={valide}
    suivantdisabled={reponse === undefined}
    precedentdisabled={true}
  />
</Etape>
