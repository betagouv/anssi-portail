<script lang="ts">
  import Etapier from '@ui/Etapier.svelte';
  import GroupeDeBoutonsRadio from '@ui/GroupeDeBoutonsRadio.svelte';
  import MiseEnExergue from '@ui/MiseEnExergue.svelte';

  import type { TypeStructure } from '../../../../../back/src/metier/nis2-simulateur/ChampsSimulateur.definitions';
  import Etape from './Etape.svelte';
  import PrecedentSuivant from './PrecedentSuivant.svelte';
  import { TitresEtapes } from './TitresEtapes';

  interface Props {
    onsuivant: (reponse: TypeStructure) => void;
  }

  let { onsuivant }: Props = $props();

  let reponse: TypeStructure | undefined = $state();

  const options = [
    {
      libellé: 'Entreprise privée ou publique',
      id: 'radio-1',
      valeur: 'privee' as const,
    },
    {
      libellé: 'Administration publique',
      id: 'radio-2',
      valeur: 'publique' as const,
      désactivé: true,
    },
  ];

  const valide = () => {
    onsuivant(reponse!);
  };
</script>

<Etape>
  <Etapier
    titreEtapeCourante={TitresEtapes['typeStructure']}
    etapeCourante={3}
    nombreEtapes={6}
    cacheTitreEtapeSuivante
  />

  <GroupeDeBoutonsRadio
    légende="Quel type de structure qualifie votre entité&#8239;?"
    radios={options}
    bind:valeur={reponse}
  />

  <MiseEnExergue
    texte="Le test est dans un premier temps focalisé sur les entreprises
            privées ou publiques. Il sera par la suite disponible pour les
            administrations publiques."
  />

  <PrecedentSuivant message="Sélectionnez une réponse" onsuivant={valide} suivantdisabled={reponse === undefined} />
</Etape>
