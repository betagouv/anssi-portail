<script lang="ts">
  import GroupeFiltres from '@catalogue/GroupeFiltres.svelte';

  import { Typologie } from './Catalogue.types';
  import ChoixFiltreTypologie from './ChoixFiltreTypologie.svelte';
</script>

<GroupeFiltres legende="Type">
  <ChoixFiltreTypologie valeur={Typologie.SERVICE} libelle="Services" icone="icone-service" />
  <ChoixFiltreTypologie valeur={Typologie.OUTIL} libelle="Outils" icone="icone-outil" />
  <ChoixFiltreTypologie valeur={Typologie.CONTENU} libelle="Contenus" icone="icone-contenu" />
</GroupeFiltres>
