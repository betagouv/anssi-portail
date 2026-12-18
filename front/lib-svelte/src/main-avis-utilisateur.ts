import { mount } from 'svelte';

import AvisUtilisateur from '@avis-utilisateur/AvisUtilisateur.svelte';
import { ControleAvisUtilisateur, entrepotNavigateurAvisUtilisateur } from '@avis-utilisateur/ControleAvisUtilisateur';

const cible = document.getElementById('avis-utilisateur')!;

const controleAvisUtilisateur = new ControleAvisUtilisateur({
  dureeMinimumEnSecondes: cible.dataset.delai,
  entrepotAvisUtilisateur: entrepotNavigateurAvisUtilisateur,
});

if (controleAvisUtilisateur.proposeAvisUtilisteur()) {
  const delaiEnSecondes = controleAvisUtilisateur.calculeDelaiRestantAvisUtilisateur();

  setTimeout(() => {
    mount(AvisUtilisateur, { target: cible });
  }, delaiEnSecondes * 1000);
}
