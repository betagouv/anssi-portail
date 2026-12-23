const cdn = 'https://lab-anssi-ui-kit-prod-s3-assets.cellar-c2.services.clever-cloud.com';
const kit = cdn + '/' + import.meta.env.VERSION_UI_KIT;
const styles = ['site', 'fonts'].map((nom) => `<link rel="stylesheet" href="/assets/styles/${nom}.css">`).join('');

export const ressources = (nonce: string) => `${styles}
<link rel="dns-prefetch" href="${cdn}">
<link rel="preconnect" href="${cdn}" crossorigin>
<link rel="stylesheet" href="${kit}/dsfr-variables.css" nonce="${nonce}">
<link rel="stylesheet" href="${kit}/dsfr-icons.css" nonce="${nonce}">`;

export const sourceClient = (origineVite?: string) => {
  if (origineVite) return new URL('/src/client.ts', origineVite).href;

  const version = (process.env.CC_COMMIT_ID || '1').slice(0, 8);
  return '/lib-svelte/dist/client/assets/client.js?version=' + encodeURIComponent(version);
};
