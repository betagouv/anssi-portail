import * as Sentry from '@sentry/node';
import { NextFunction, Request, Response } from 'express';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { controleurErreursSentry } from '../../src/infra/sentry.js';

vi.mock('@sentry/node', async (importeOriginal) => ({
  ...(await importeOriginal<typeof import('@sentry/node')>()),
  captureException: vi.fn(),
}));

describe("L'adaptateur de gestion des erreurs Sentry", () => {
  let reponse: Response;
  let suite: NextFunction;

  beforeEach(() => {
    vi.clearAllMocks();
    reponse = {
      status: vi.fn().mockReturnThis(),
      end: vi.fn(),
    } as unknown as Response;
    suite = vi.fn();
  });

  it("capture et propage l'erreur", () => {
    const erreur = new Error('Erreur inattendue');

    controleurErreursSentry(erreur, {} as Request, reponse, suite);

    expect(Sentry.captureException).toHaveBeenCalledExactlyOnceWith(erreur, {
      mechanism: { type: 'auto.middleware.express', handled: false },
    });
    expect(suite).toHaveBeenCalledExactlyOnceWith(erreur);
  });

  it.each([{ status: 400 }, { statusCode: 404 }, { status_code: '422' }, { output: { statusCode: 429 } }])(
    'propage une erreur client sans la capturer (%j)',
    (statut) => {
      const erreur = Object.assign(new Error('Erreur client'), statut);

      controleurErreursSentry(erreur, {} as Request, reponse, suite);

      expect(Sentry.captureException).not.toHaveBeenCalled();
      expect(suite).toHaveBeenCalledExactlyOnceWith(erreur);
    }
  );

  it('capture et propage une erreur serveur avec un statut explicite', () => {
    const erreur = Object.assign(new Error('Service indisponible'), { statusCode: 503 });

    controleurErreursSentry(erreur, {} as Request, reponse, suite);

    expect(Sentry.captureException).toHaveBeenCalledExactlyOnceWith(erreur, {
      mechanism: { type: 'auto.middleware.express', handled: false },
    });
    expect(suite).toHaveBeenCalledExactlyOnceWith(erreur);
  });
});
