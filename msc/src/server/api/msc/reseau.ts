import type { IncomingMessage, ServerResponse } from 'node:http';
import proxyaddr from 'proxy-addr';

import { fabriqueCleRateLimit } from '../clefRateLimit.js';
import type { ConfigurationServeur } from '../configurationServeur.js';

const duréeFenêtre = Temporal.Duration.from({ minutes: 1 }).total('milliseconds');

class LimiteDeRequêtes {
  private compteurs = new Map<string, { compteur: number; réinitialisation: number }>();
  private prochainNettoyage = 0;

  constructor(private readonly limite: number) {}

  autorise(clé: string, réponse: ServerResponse, maintenant: number) {
    if (maintenant >= this.prochainNettoyage) {
      for (const [adresse, compteur] of this.compteurs) {
        if (compteur.réinitialisation <= maintenant) this.compteurs.delete(adresse);
      }
      this.prochainNettoyage = maintenant + duréeFenêtre;
    }
    let compteur = this.compteurs.get(clé);
    if (!compteur || compteur.réinitialisation <= maintenant) {
      compteur = { compteur: 0, réinitialisation: maintenant + duréeFenêtre };
      this.compteurs.set(clé, compteur);
    }
    compteur.compteur++;
    réponse.setHeader('X-RateLimit-Limit', this.limite);
    réponse.setHeader('X-RateLimit-Remaining', Math.max(0, this.limite - compteur.compteur));
    réponse.setHeader('X-RateLimit-Reset', Math.ceil(compteur.réinitialisation / 1000));
    if (compteur.compteur <= this.limite) return true;

    réponse.setHeader('Retry-After', Math.ceil((compteur.réinitialisation - maintenant) / 1000));
    réponse.statusCode = 429;
    réponse.setHeader('Content-Type', 'text/html; charset=utf-8');
    réponse.end('Too many requests, please try again later.');
    return false;
  }
}

export const contrôleRéseau = (configuration: ConfigurationServeur['reseau']) => {
  const { trustProxy, ipAutorisees } = configuration;
  const clef = fabriqueCleRateLimit(trustProxy);
  const confiance = (_adresse: string, position: number) => position < trustProxy;
  const autoriseIp = ipAutorisees === false ? undefined : proxyaddr.compile(ipAutorisees);
  const globale = new LimiteDeRequêtes(configuration.maxRequetesParMinutes);
  const api = new LimiteDeRequêtes(configuration.maxRequetesParMinuteAPI);
  const retours = new LimiteDeRequêtes(configuration.maxRequetesParMinuteRetoursUtilisateurs);

  return (requête: IncomingMessage, réponse: ServerResponse, chemin: string) => {
    const maintenant = Date.now();
    const adresse = clef({ ip: proxyaddr(requête, confiance), headers: requête.headers });
    if (!globale.autorise(adresse, réponse, maintenant)) return false;
    if (/^\/(?:api|oidc)(?:\/|$)/iu.test(chemin) && !api.autorise(adresse, réponse, maintenant)) return false;
    if (
      requête.method === 'POST' &&
      /^\/api\/(?:articles\/[^/]+\/avis|mesures\/[^/]+\/avis|outils\/retours\/[^/]+|retour-mini-tests\/[^/]+)\/?$/iu.test(
        chemin
      ) &&
      !retours.autorise(adresse, réponse, maintenant)
    )
      return false;

    if (autoriseIp) {
      const transféré = requête.headers['x-forwarded-for'];
      const origine =
        typeof transféré === 'string'
          ? transféré
              .split(',')
              .map((ip) => ip.trim())
              .filter(Boolean)
              .at(-1)
          : undefined;
      if (!origine || !autoriseIp(origine, 0)) {
        réponse.statusCode = 401;
        réponse.end();
        return false;
      }
    }
    return true;
  };
};
