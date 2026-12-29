<script lang="ts">
  import DsfrStepper from '@lab-anssi/ui-kit/dsfr/DsfrStepper.svelte';

  type Props = {
    etapeCourante: number;
    nombreEtapes: number;
    titreEtapeCourante: string;
    titreEtapeSuivante?: string;
    niveauTitre?: 2 | 3 | 4 | 5;
    cacheTitreEtapeSuivante?: boolean;
  };

  const {
    etapeCourante,
    nombreEtapes,
    titreEtapeCourante,
    titreEtapeSuivante = '',
    niveauTitre = 2,
    cacheTitreEtapeSuivante = false,
  }: Props = $props();
</script>

<DsfrStepper
  currentStep={etapeCourante}
  stepCount={nombreEtapes}
  level={niveauTitre}
  title={titreEtapeCourante}
  nextStep={titreEtapeSuivante}
  hideDetails={cacheTitreEtapeSuivante}
/>
