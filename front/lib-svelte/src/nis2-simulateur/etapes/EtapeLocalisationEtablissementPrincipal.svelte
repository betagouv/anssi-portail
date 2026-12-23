<script lang="ts">
  import Etapier from '@ui/Etapier.svelte';
  import GroupeDeBoutonsRadio from '@ui/GroupeDeBoutonsRadio.svelte';

  import type { AppartenancePaysUnionEuropeenne } from '../../../../../back/src/metier/nis2-simulateur/ChampsSimulateur.definitions';
  import Etape from './Etape.svelte';
  import {
    optionAutre,
    optionFrance,
    optionHorsUe,
    reponseEstComplete,
  } from './EtapeLocalisationEtablissementPrincipal';
  import PrecedentSuivant from './PrecedentSuivant.svelte';
  import { TitresEtapes } from './TitresEtapes';

  interface Props {
    onsuivant: (reponse: {
      paysDecision: AppartenancePaysUnionEuropeenne;
      paysOperation?: AppartenancePaysUnionEuropeenne;
      paysSalaries?: AppartenancePaysUnionEuropeenne;
    }) => void;
  }

  let { onsuivant }: Props = $props();

  let paysDecision: AppartenancePaysUnionEuropeenne | undefined = $state();
  let paysOperation: AppartenancePaysUnionEuropeenne | undefined = $state();
  let paysSalaries: AppartenancePaysUnionEuropeenne | undefined = $state();

  const paysDecisionEstHorsUE = $derived(paysDecision?.includes('horsue'));
  const paysOperationEstHorsUE = $derived(paysOperation?.includes('horsue'));

  const choisisDecision = (valeur: AppartenancePaysUnionEuropeenne | undefined) => {
    paysDecision = valeur;
    paysOperation = undefined;
    paysSalaries = undefined;
  };
  const choisisOperation = (valeur: AppartenancePaysUnionEuropeenne | undefined) => {
    paysOperation = valeur;
    paysSalaries = undefined;
  };

  const valide = () => {
    onsuivant({
      paysDecision: paysDecision!,
      paysOperation,
      paysSalaries,
    });
  };
</script>

<Etape>
  <Etapier
    titreEtapeCourante={TitresEtapes['localisationEtablissementPrincipal']}
    etapeCourante={6}
    nombreEtapes={6}
    cacheTitreEtapeSuivante
  />

  <GroupeDeBoutonsRadio
    légende="Dans quel pays sont principalement prises les décisions relatives aux mesures de gestion des risques en matière de cyber&shy;sécurité&#8239;?"
    radios={[optionFrance('pays-decision'), optionAutre('pays-decision'), optionHorsUe('pays-decision')]}
    bind:valeur={() => paysDecision, choisisDecision}
  />

  {#if paysDecisionEstHorsUE}
    <GroupeDeBoutonsRadio
      légende="Dans quel pays les opérations de cyber&shy;sécurité sont-elles effectuées&#8239;?"
      radios={[optionFrance('pays-operation'), optionAutre('pays-operation'), optionHorsUe('pays-operation')]}
      bind:valeur={() => paysOperation, choisisOperation}
    />
  {/if}

  {#if paysOperationEstHorsUE}
    <GroupeDeBoutonsRadio
      légende="Dans quel pays votre entité possède-t-elle l’établissement comptant le plus grand nombre de salariés dans l’Union européenne&#8239;?"
      radios={[optionFrance('pays-autre'), optionAutre('pays-autre')]}
      bind:valeur={paysSalaries}
    />
  {/if}

  <PrecedentSuivant
    message="Sélectionnez au moins une réponse"
    onsuivant={valide}
    suivantdisabled={!reponseEstComplete({
      paysDecision,
      paysOperation,
      paysSalaries,
    })}
  />
</Etape>
