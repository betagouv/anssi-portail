import type { Attachment } from 'svelte/attachments';

type TypeNoeud = HTMLTextAreaElement | HTMLSelectElement | HTMLInputElement;

export const validationChamp =
  (messageSiInvalide: string): Attachment<TypeNoeud> =>
  (noeud) => {
    if (!messageSiInvalide) return;

    const messageErreur = document.createElement('span');
    messageErreur.classList.add('erreur-champ-saisie');
    messageErreur.style.display = 'none';
    noeud.after(messageErreur);

    noeud.addEventListener('invalid', onInvalid);
    noeud.addEventListener('input', onInput);

    function onInvalid() {
      messageErreur.textContent = messageSiInvalide;
      messageErreur.style.display = 'flex';
      noeud.classList.add('invalide');
    }

    function onInput() {
      if (noeud.validationMessage == '') {
        messageErreur.textContent = '';
        messageErreur.style.display = 'none';
        noeud.classList.remove('invalide');
      }
    }

    return () => {
      noeud.removeEventListener('invalid', onInvalid);
      noeud.removeEventListener('input', onInput);
    };
  };
