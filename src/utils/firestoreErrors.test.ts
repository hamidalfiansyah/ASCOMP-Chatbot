import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isPermissionDeniedError,
  isUnavailableOrTimeoutError,
  runWithTimeout,
} from './firestoreErrors';

test('isPermissionDeniedError detects permission-denied and unauthenticated errors', () => {
  assert.equal(isPermissionDeniedError({ code: 'permission-denied' }), true);
  assert.equal(
    isPermissionDeniedError(new Error('Missing or insufficient permissions.')),
    true
  );
  assert.equal(isPermissionDeniedError({ code: 'unavailable' }), false);
});

test('isUnavailableOrTimeoutError detects unavailable, offline, and timeout errors', () => {
  assert.equal(isUnavailableOrTimeoutError({ code: 'unavailable' }), true);
  assert.equal(
    isUnavailableOrTimeoutError(
      new Error('Could not reach Cloud Firestore backend. Backend didn\'t respond within 10 seconds.')
    ),
    true
  );
  assert.equal(isUnavailableOrTimeoutError(new Error('FIRESTORE_TIMEOUT')), true);
  assert.equal(isUnavailableOrTimeoutError({ code: 'permission-denied' }), false);
});

test('runWithTimeout resolves fast promises and rejects stalled promises cleanly', async () => {
  const fast = await runWithTimeout(Promise.resolve('ok'), 200);
  assert.equal(fast, 'ok');

  const neverSettles = new Promise<string>(() => {});
  await assert.rejects(() => runWithTimeout(neverSettles, 25), (err: Error & { code?: string }) => {
    assert.equal(err.code, 'unavailable');
    assert.ok(err.message.includes('FIRESTORE_TIMEOUT'));
    return true;
  });
});
