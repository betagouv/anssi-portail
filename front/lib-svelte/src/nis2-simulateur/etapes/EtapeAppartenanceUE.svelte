<script lang="ts">
  import Etapier from '@ui/Etapier.svelte';
  import GroupeDeBoutonsRadio from '@ui/GroupeDeBoutonsRadio.svelte';
  import MiseEnExergue from '@ui/MiseEnExergue.svelte';

  import type { AppartenancePaysUnionEuropeenne } from '../../../../../back/src/metier/nis2-simulateur/ChampsSimulateur.definitions';
  import Etape from './Etape.svelte';
  import PrecedentSuivant from './PrecedentSuivant.svelte';
  import { TitresEtapes } from './TitresEtapes';

  interface Props {
    onsuivant: (reponse: AppartenancePaysUnionEuropeenne) => void;
  }

  let { onsuivant }: Props = $props();

  let reponse: AppartenancePaysUnionEuropeenne | undefined = $state();

  const valide = () => {
    onsuivant(reponse!);
  };
</script>

<Etape>
  <Etapier
    titreEtapeCourante={TitresEtapes['appartenanceUnionEuropeenne']}
    etapeCourante={2}
    nombreEtapes={6}
    cacheTitreEtapeSuivante
  />

  <GroupeDeBoutonsRadio
    légende="Dans quel État membre de l’Union européenne êtes-vous établi&#8239;?"
    astuce="Pour votre entreprise filiale si celle-ci fait partie d’un groupe,
            ou pour le groupe si celui-ci mène une activité économique.
            Ce sujet pourra être précisé par la Commission européenne."
    radios={[
      { libellé: 'France', id: 'radio-fr', valeur: 'france' as const },
      {
        libellé: "Autres États membres de l'Union européenne",
        id: 'radio-autre',
        valeur: 'autre' as const,
        désactivé: true,
      },
      {
        libellé: 'Autres États hors Union européenne',
        id: 'radio-horsue',
        valeur: 'horsue' as const,
        désactivé: true,
      },
    ]}
    bind:valeur={reponse}
  />

  <MiseEnExergue
    texte="Le test est dans un premier temps focalisé sur les entités établies en France, il sera par la suite disponible pour les entités établies dans les autres États de l'Union européenne et dans les États hors Union européenne."
  />

  <PrecedentSuivant message="Sélectionnez une réponse" onsuivant={valide} suivantdisabled={reponse === undefined} />
</Etape>
