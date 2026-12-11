<script lang="ts">
  import { Langue } from '$lib/catalogue/Guide.types';

  import GroupeFiltres from '../GroupeFiltres.svelte';
  import ChoixFiltreLangue from './ChoixFiltreLangue.svelte';
</script>

<GroupeFiltres legende="Langue">
  <ChoixFiltreLangue valeur={Langue.FR} libelle="Français" />
  <ChoixFiltreLangue valeur={Langue.EN} libelle="Anglais " />
</GroupeFiltres>
