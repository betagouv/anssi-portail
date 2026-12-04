import type { IncomingMessage } from 'node:http';
import { isIPv6 } from 'node:net';
import parseForwarded from 'forwarded-parse';
import { Address6 } from 'ip-address';

const sousRéseauCompatibleIPv4 = new Address6('::/96');

const clefPourAdresse = (ip: string) => {
  if (!isIPv6(ip)) return ip;
  const adresse = new Address6(ip);
  if (adresse.isMapped4() || (adresse.is4() && adresse.isInSubnet(sousRéseauCompatibleIPv4))) {
    return adresse.to4().correctForm();
  }
  return new Address6(`${ip}/56`).networkForm();
};

export const fabriqueCleRateLimit =
  (nombreProxiesDeConfiance: number) =>
  (requete: Pick<IncomingMessage, 'headers'> & { ip: string | undefined }): string => {
    let adresseIp = requete.ip;

    if (nombreProxiesDeConfiance > 0) {
      const enteteForwarded = requete.headers.forwarded;
      if (typeof enteteForwarded === 'string') {
        try {
          const proxies = parseForwarded(enteteForwarded);
          const indexAdresseClient = proxies.length - nombreProxiesDeConfiance;
          adresseIp = proxies[indexAdresseClient]?.for ?? adresseIp;
        } catch {
          // Conserve l'adresse déterminée par les proxies de confiance.
        }
      }
    }

    const adresseIpNormalisée = (adresseIp ?? 'unknown').replace(/^\[(.*)\]$/, '$1');
    return clefPourAdresse(adresseIpNormalisée);
  };
