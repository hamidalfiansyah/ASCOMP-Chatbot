import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {
  extractBearerToken,
  getConfiguredFirebaseProjectId,
  validateFirebaseJwtStructureAndClaims,
} from './firebaseAuthServer';

function toBase64Url(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function makeFakeJwt(header: object, payload: object, signature = 'sig'): string {
  return `${toBase64Url(JSON.stringify(header))}.${toBase64Url(JSON.stringify(payload))}.${toBase64Url(signature)}`;
}

test('extractBearerToken extracts bearer tokens and rejects invalid headers', () => {
  assert.equal(extractBearerToken('Bearer abc.def.ghi'), 'abc.def.ghi');
  assert.equal(extractBearerToken('bearer   xyz123 '), 'xyz123');
  assert.equal(extractBearerToken(undefined), null);
  assert.equal(extractBearerToken('Basic abc123'), null);
  assert.equal(extractBearerToken('Bearer'), null);
});

test('getConfiguredFirebaseProjectId reads env config cleanly', () => {
  assert.equal(
    getConfiguredFirebaseProjectId({ VITE_FIREBASE_PROJECT_ID: 'ascomp-prod' } as NodeJS.ProcessEnv),
    'ascomp-prod'
  );
  assert.equal(
    getConfiguredFirebaseProjectId({
      VITE_FIREBASE_CONFIG: JSON.stringify({ projectId: 'ascomp-json' }),
    } as NodeJS.ProcessEnv),
    'ascomp-json'
  );
});

test('validateFirebaseJwtStructureAndClaims validates claims, expiry, projectId, and anonymous rejection', () => {
  const now = 1_700_000_000;
  const validToken = makeFakeJwt(
    { alg: 'RS256', kid: 'key-1' },
    {
      iss: 'https://securetoken.google.com/ascomp-prod',
      aud: 'ascomp-prod',
      sub: 'uid-admin-1',
      iat: now - 60,
      exp: now + 3600,
      email: 'admin@ascomp.id',
      firebase: { sign_in_provider: 'password' },
    }
  );

  const verified = validateFirebaseJwtStructureAndClaims(validToken, 'ascomp-prod', now);
  assert.equal(verified.payload.sub, 'uid-admin-1');

  assert.throws(
    () => validateFirebaseJwtStructureAndClaims(validToken, 'other-project', now),
    /bukan untuk project Firebase/
  );

  const expiredToken = makeFakeJwt(
    { alg: 'RS256', kid: 'key-1' },
    {
      iss: 'https://securetoken.google.com/ascomp-prod',
      aud: 'ascomp-prod',
      sub: 'uid-admin-1',
      iat: now - 4000,
      exp: now - 10,
      firebase: { sign_in_provider: 'password' },
    }
  );
  assert.throws(
    () => validateFirebaseJwtStructureAndClaims(expiredToken, 'ascomp-prod', now),
    /kedaluwarsa/
  );

  const anonToken = makeFakeJwt(
    { alg: 'RS256', kid: 'key-1' },
    {
      iss: 'https://securetoken.google.com/ascomp-prod',
      aud: 'ascomp-prod',
      sub: 'anon-1',
      iat: now - 10,
      exp: now + 3600,
      firebase: { sign_in_provider: 'anonymous' },
    }
  );
  assert.throws(
    () => validateFirebaseJwtStructureAndClaims(anonToken, 'ascomp-prod', now),
    /anonim/
  );

  // Sanity check that crypto module verifies real RS256 signatures
  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
  const signingInput = validToken.split('.').slice(0, 2).join('.');
  const realSig = crypto.sign('RSA-SHA256', Buffer.from(signingInput), privateKey);
  assert.equal(crypto.verify('RSA-SHA256', Buffer.from(signingInput), publicKey, realSig), true);
});
