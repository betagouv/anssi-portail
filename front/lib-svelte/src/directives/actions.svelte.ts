import type { Attachment } from 'svelte/attachments';

export const clic =
  (clicOuTouchePressee: (e: MouseEvent | KeyboardEvent) => void): Attachment<HTMLElement> =>
  (element) => {
    const gereLeClic = (event: MouseEvent) => {
      clicOuTouchePressee(event);
    };
    const gereLeClavier = (event: KeyboardEvent) => {
      if (event.key === 'Enter' || event.key === ' ') {
        clicOuTouchePressee(event);
      }
    };

    element.addEventListener('click', gereLeClic);
    element.addEventListener('keydown', gereLeClavier);

    return () => {
      element.removeEventListener('click', gereLeClic);
      element.removeEventListener('keydown', gereLeClavier);
    };
  };
