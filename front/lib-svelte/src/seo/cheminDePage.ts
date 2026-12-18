import { getContext } from 'svelte';

export const cheminDePage = () => {
  const location = getContext<URL | undefined>('location');
  return location ? location.pathname.replace(/\/$/, '') || '/' : undefined;
};
