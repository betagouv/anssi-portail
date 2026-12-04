export const nomDeCapture = (sousDossier: 'publiques' | 'connectees', url: string) =>
  `${sousDossier}/${url === '/' ? 'accueil' : url.slice(1).replaceAll('/', '-')}.png`;
