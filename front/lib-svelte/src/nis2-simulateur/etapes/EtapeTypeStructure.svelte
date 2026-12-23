<script lang="ts">
  import Etapier from '@ui/Etapier.svelte';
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
      label: 'Entreprise privée ou publique',
      name: 'radios',
      id: 'radio-1',
      value: 'privee',
    },
    {
      label: 'Administration publique',
      name: 'radios',
      id: 'radio-2',
      value: 'publique',
      disabled: true,
    },
  ];

  const choisis = (e: { detail: TypeStructure }) => {
    reponse = e.detail;
  };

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

  <dsfr-radios-group
    legend="Quel type de structure qualifie votre entité&#8239;?"
    radios={options}
    onvaluechanged={choisis}
  ></dsfr-radios-group>

  <MiseEnExergue
    texte="Le test est dans un premier temps focalisé sur les entreprises
            privées ou publiques. Il sera par la suite disponible pour les
            administrations publiques."
  />

  <PrecedentSuivant message="Sélectionnez une réponse" onsuivant={valide} suivantdisabled={reponse === undefined} />
</Etape>
