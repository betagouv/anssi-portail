<script lang="ts">
  import { Typologie } from '$lib/catalogue/Catalogue.types';

  import ChoixFiltreTypologie from './ChoixFiltreTypologie.svelte';
  import GroupeFiltres from './GroupeFiltres.svelte';
</script>

<GroupeFiltres legende="Type">
  <ChoixFiltreTypologie valeur={Typologie.SERVICE} libelle="Services" icone="icone-service" />
  <ChoixFiltreTypologie valeur={Typologie.OUTIL} libelle="Outils" icone="icone-outil" />
  <ChoixFiltreTypologie valeur={Typologie.CONTENU} libelle="Contenus" icone="icone-contenu" />
</GroupeFiltres>
