<script lang="ts">
  import CompteurFiltre from '@catalogue/CompteurFiltre.svelte';
  import GroupeFiltres from '@catalogue/GroupeFiltres.svelte';
  import CaseACocher from '@ui/CaseACocher.svelte';
  import ChoixFiltre from '@ui/ChoixFiltre.svelte';

  import { Source } from './Catalogue.types';
  import ChoixFiltreSource from './ChoixFiltreSource.svelte';
  import { nombreResultats } from './stores/nombreResultats.store';
  import { rechercheParSource } from './stores/rechercheParSource.store';

  let anssiPartielles = $state(false);

  $effect(() => {
    if (
      $rechercheParSource.includes(Source.CERTFR) ||
      $rechercheParSource.includes(Source.INNOVATION_ANSSI) ||
      $rechercheParSource.includes(Source.ANSSI)
    ) {
      anssiPartielles = !(
        $rechercheParSource.includes(Source.CERTFR) &&
        $rechercheParSource.includes(Source.INNOVATION_ANSSI) &&
        $rechercheParSource.includes(Source.ANSSI)
      );
      rechercheParSource.ajoute(Source.ANSSI_TOUTES);
    } else {
      anssiPartielles = false;
      rechercheParSource.retire(Source.ANSSI_TOUTES);
    }
  });

  const gereCocheANSSI = () => {
    if (!$rechercheParSource.includes(Source.ANSSI_TOUTES)) {
      rechercheParSource.ajoute(Source.CERTFR);
      rechercheParSource.ajoute(Source.INNOVATION_ANSSI);
      rechercheParSource.ajoute(Source.ANSSI);
    } else {
      rechercheParSource.retire(Source.CERTFR);
      rechercheParSource.retire(Source.INNOVATION_ANSSI);
      rechercheParSource.retire(Source.ANSSI);
    }
  };

  let cocheToutesLesSources = $derived($rechercheParSource.includes(Source.ANSSI_TOUTES));
</script>

<GroupeFiltres légende="Source">
  <ChoixFiltre>
    <CaseACocher
      id="toutes-les-sources"
      libellé="Toutes les sources ANSSI"
      coché={cocheToutesLesSources}
      bind:indéterminé={anssiPartielles}
      surChangement={gereCocheANSSI}
    />
    <CompteurFiltre nombre={$nombreResultats.parSource[Source.ANSSI_TOUTES]} />
  </ChoixFiltre>
  <GroupeFiltres légende="Sources ANSSI" imbriqué>
    <ChoixFiltreSource valeur={Source.CERTFR} libelle="CERT-FR" />
    <ChoixFiltreSource valeur={Source.INNOVATION_ANSSI} libelle="Innovation ANSSI" />
    <ChoixFiltreSource valeur={Source.ANSSI} libelle="ANSSI" />
  </GroupeFiltres>
  <ChoixFiltreSource valeur={Source.PARTENAIRES} libelle="Partenaires" />
</GroupeFiltres>
