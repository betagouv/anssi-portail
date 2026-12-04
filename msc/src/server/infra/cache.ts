import { aujourdhuiÀ, HeureLocale } from './dates.js';
import { FournisseurHorloge } from './fournisseurHorloge.js';

type EntreeDeCache<T> = {
  expiration?: Temporal.Instant;
  valeur: T;
};

type ConfigurationCache = { ttl: Temporal.Duration } | { expireChaqueJourÀ: HeureLocale };

export class Cache<T> {
  private readonly cache: Map<string, EntreeDeCache<T>> = new Map();
  private readonly requetesEnVol: Map<string, Promise<T>> = new Map();

  constructor(private readonly configuration?: ConfigurationCache) {}

  supprimeTout() {
    this.cache.clear();
    this.requetesEnVol.clear();
  }

  async get(clefCache: string, fonction: () => Promise<T>): Promise<T> {
    const entree = this.cache.get(clefCache);
    if (entree && !this.aExpiré(entree)) {
      return entree.valeur;
    }

    if (this.requetesEnVol.has(clefCache)) {
      return this.requetesEnVol.get(clefCache)!;
    }

    return await this.metsEnCache(fonction, clefCache);
  }

  private metsEnCache(fonction: () => Promise<T>, clefCache: string): Promise<T> {
    const promesse = (async () => {
      try {
        const resultat = await fonction();
        this.cache.set(clefCache, {
          valeur: resultat,
          expiration: this.prochaineExpiration(),
        });
        return resultat;
      } catch (erreur: unknown | Error) {
        if (this.cache.has(clefCache)) {
          return this.cache.get(clefCache)!.valeur;
        }
        throw erreur;
      }
    })().finally(() => {
      this.requetesEnVol.delete(clefCache);
    });

    this.requetesEnVol.set(clefCache, promesse);
    return promesse;
  }

  private aExpiré({ expiration }: EntreeDeCache<T>): boolean {
    return !!expiration && Temporal.Instant.compare(FournisseurHorloge.maintenant(), expiration) > 0;
  }

  private prochaineExpiration(): Temporal.Instant | undefined {
    if (!this.configuration) return undefined;
    const maintenant = FournisseurHorloge.maintenant();
    return 'ttl' in this.configuration
      ? maintenant.add(this.configuration.ttl)
      : this.prochaineOccurrenceDe(this.configuration.expireChaqueJourÀ, maintenant);
  }

  private prochaineOccurrenceDe(heureLocale: HeureLocale, maintenant: Temporal.Instant): Temporal.Instant {
    const aujourdhui = aujourdhuiÀ(heureLocale, maintenant);
    const estPassée = Temporal.Instant.compare(aujourdhui.toInstant(), maintenant) <= 0;
    return (estPassée ? aujourdhui.add({ days: 1 }) : aujourdhui).toInstant();
  }
}
