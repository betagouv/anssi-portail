declare namespace Express {
  export interface Request {
    emailUtilisateurCourant?: string;
    utilisateur: Utilisateur | undefined;
  }

  export type CorpsDeRequeteTypee<T> = import('express').Request<Record<string, unknown>, unknown, T>;

  export interface Response {
    envoiePage: (
      slug: import('@infra/enrichissement/adaptateurRenduPage.js').SlugPage,
      paramètres?: import('@infra/enrichissement/chargeurs.js').ParamètresPage
    ) => Promise<void>;
  }
}
