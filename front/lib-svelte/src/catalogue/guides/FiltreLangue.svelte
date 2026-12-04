<script lang="ts">
  import GroupeFiltres from '@catalogue/GroupeFiltres.svelte';

  import { Langue } from '../Guide.types';
  import ChoixFiltreLangue from './ChoixFiltreLangue.svelte';
</script>

<GroupeFiltres legende="Langue">
  <ChoixFiltreLangue valeur={Langue.FR} libelle="Français" />
  <ChoixFiltreLangue valeur={Langue.EN} libelle="Anglais " />
</GroupeFiltres>
