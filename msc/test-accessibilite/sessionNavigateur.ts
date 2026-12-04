import { createHmac } from 'node:crypto';
import type { BrowserContext } from '@playwright/test';
import { encodeSession } from '#tests/support/cookie';
import jwt from 'jsonwebtoken';

export const secretsSession = {
  SECRET_JWT: 'secret-jwt-des-tests-d-accessibilite',
  SECRET_COOKIE: 'secret-cookie-des-tests-d-accessibilite',
};

export const ouvreSession = async (contexte: BrowserContext, url: string, expirée = false) => {
  const email = 'jeanne.dupont@user.com';
  const token = jwt.sign({ email }, secretsSession.SECRET_JWT, { expiresIn: expirée ? -1 : '1h' });
  const cookie = encodeSession({ email, token });
  const signature = createHmac('sha1', secretsSession.SECRET_COOKIE).update(cookie).digest('base64url');
  await contexte.addCookies([
    { name: 'session', value: cookie.slice('session='.length), url },
    { name: 'session.sig', value: signature, url },
  ]);
};
