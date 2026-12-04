<script lang="ts">
  import { Source } from '$lib/catalogue/Catalogue.types';
  import { nombreResultats } from '$lib/catalogue/stores/nombreResultats.store';
  import { rechercheParSource } from '$lib/catalogue/stores/rechercheParSource.store';
  import CaseACocher from '$lib/ui/CaseACocher.svelte';

  import ChoixFiltreSource from './ChoixFiltreSource.svelte';
  import GroupeFiltres from './GroupeFiltres.svelte';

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

<GroupeFiltres legende="Source">
  <div class="choix">
    <CaseACocher
      id="toutes-les-sources"
      libellé="Toutes les sources ANSSI"
      coché={cocheToutesLesSources}
      bind:indéterminé={anssiPartielles}
      surChangement={gereCocheANSSI}
    />
    <span class="compte">{$nombreResultats.parSource[Source.ANSSI_TOUTES]}</span>
  </div>
  <GroupeFiltres>
    <ChoixFiltreSource valeur={Source.CERTFR} libelle="CERT-FR" />
    <ChoixFiltreSource valeur={Source.INNOVATION_ANSSI} libelle="Innovation ANSSI" />
    <ChoixFiltreSource valeur={Source.ANSSI} libelle="ANSSI" />
  </GroupeFiltres>
  <ChoixFiltreSource valeur={Source.PARTENAIRES} libelle="Partenaires" />
</GroupeFiltres>
