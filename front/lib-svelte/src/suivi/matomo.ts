const suiviAutorisé = () => {
  try {
    return localStorage.getItem('optOutMatomo') !== 'true';
  } catch {
    return false;
  }
};

const chargeScript = (url: string) => {
  const script = document.createElement('script');
  script.async = true;
  script.src = url;
  document.head.append(script);
};

const configuration = document.getElementById('script-matomo')?.dataset;
if (configuration && suiviAutorisé()) {
  const { idSiteMatomo, urlTagManagerMatomo } = configuration;
  if (idSiteMatomo) {
    const url = 'https://stats.beta.gouv.fr/';
    window._paq ??= [];
    window._paq.push(['trackPageView']);
    window._paq.push(['enableLinkTracking']);
    window._paq.push(['setTrackerUrl', url + 'matomo.php']);
    window._paq.push(['setSiteId', idSiteMatomo]);
    chargeScript(url + 'matomo.js');
  }

  if (urlTagManagerMatomo) {
    window._mtm ??= [];
    window._mtm.push({ 'mtm.startTime': Date.now(), event: 'mtm.Start' });
    chargeScript(urlTagManagerMatomo);
  }
}
