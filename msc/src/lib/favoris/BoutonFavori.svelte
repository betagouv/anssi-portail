<script lang="ts">
  import axios from '@anssi-portail/axios';

  import type { IdItem } from '$lib/catalogue/Catalogue.types';
  import { utiliseProfil } from '$lib/stores/profil.store';
  import Bouton from '$lib/ui/Bouton.svelte';

  import { utiliseFavoris } from '$lib/stores/favorisDePage.svelte';

  const favorisStore = utiliseFavoris();
  const profilStore = utiliseProfil();

  interface Props {
    idItem: IdItem;
    avecTexte?: boolean;
    taille?: 'sm' | 'md';
    avecBordure?: boolean;
  }

  let { idItem, avecTexte = false, taille = 'md', avecBordure = false }: Props = $props();

  let estFavori = $derived($favorisStore.includes(idItem));
  let libelle = $derived(estFavori ? 'Retirer le favori' : 'Ajouter en favori');
  let titre = $derived($profilStore ? '' : 'Connectez-vous pour profiter des favoris');
  let icone = $derived(estFavori ? 'heart-fill' : 'heart-line');
  let iconeSeule = $derived(!avecTexte || !$profilStore);
  let type = $derived((avecBordure ? 'tertiaire' : 'tertiaire-sans-bordure') as 'tertiaire' | 'tertiaire-sans-bordure');

  const actionSurClick = async () => {
    const idFavori = idItem;
    if (!$profilStore) return;

    try {
      if (estFavori) {
        await axios.delete(`/api/favoris/${encodeURIComponent(idFavori)}`);
        favorisStore.retire(idFavori);
      } else {
        await axios.post('/api/favoris', { idItemCyber: idFavori });
        favorisStore.ajoute(idFavori);
      }
    } catch (error) {
      console.error('API indisponible', error);
    }
  };
</script>

<Bouton {libelle} {titre} {iconeSeule} {icone} {type} surClic={actionSurClick} {taille} />
