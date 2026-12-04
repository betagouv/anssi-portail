<script lang="ts">
  import GroupeFiltres from '@catalogue/GroupeFiltres.svelte';

  import { DroitAcces } from './Catalogue.types';
  import ChoixFiltreAccessibilite from './ChoixFiltreAccessibilite.svelte';
</script>

<GroupeFiltres legende="Accessibles pour">
  <ChoixFiltreAccessibilite valeur={DroitAcces.ACCES_LIBRE} libelle="Accès libre" />
  <ChoixFiltreAccessibilite valeur={DroitAcces.ENTITES_PUBLIQUES} libelle="Entités publiques" />
  <ChoixFiltreAccessibilite valeur={DroitAcces.REGULES_NIS2} libelle="Entités régulées / NIS2" />
</GroupeFiltres>
