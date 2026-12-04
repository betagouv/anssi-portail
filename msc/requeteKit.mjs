// Les fichiers servis directement par Vite ou adapter-node gardent leur URL.
export const prépareRequêteKit = (req) => {
  if (req.msc?.statutRendu === 503) {
    req.url = '/maintenance';
    if (req.method !== 'HEAD') req.method = 'GET';
  }
  return req;
};
