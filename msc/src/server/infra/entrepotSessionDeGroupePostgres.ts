import Knex from 'knex';

import { EntrepotSessionDeGroupe } from '@metier/mini-tests/maturite-cyber/entrepotSessionDeGroupe.js';
import { SessionDeGroupe } from '@metier/mini-tests/maturite-cyber/sessionDeGroupe.js';

import config from '../../../knexfile.js';

export class EntrepotSessionDeGroupePostgres implements EntrepotSessionDeGroupe {
  knex: Knex.Knex;

  constructor() {
    this.knex = Knex(config);
  }

  async tous(): Promise<SessionDeGroupe[]> {
    const sessions = await this.knex('sessions_groupe');
    return sessions.map((d) => new SessionDeGroupe(d.code));
  }

  async ajoute(sessionDeGroupe: SessionDeGroupe): Promise<void> {
    await this.knex('sessions_groupe').insert({
      code: sessionDeGroupe.code,
    });
  }

  async parCode(code: string): Promise<SessionDeGroupe | undefined> {
    const donneesSession = await this.knex('sessions_groupe').where({ code }).first();
    if (!donneesSession) {
      return undefined;
    }
    return new SessionDeGroupe(donneesSession.code);
  }
}
