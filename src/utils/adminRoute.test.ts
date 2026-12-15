import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canAccessAdminCrud,
  getPublicReturnUrl,
  isAdminPortalUrl,
  mapFirebaseAuthError,
} from './adminRoute';

test('isAdminPortalUrl detects /ascmin path, query, and hash variants accurately', () => {
  assert.equal(isAdminPortalUrl({ pathname: '/ascmin' }), true);
  assert.equal(isAdminPortalUrl({ pathname: '/ascmin/' }), true);
  assert.equal(isAdminPortalUrl({ pathname: '/ASCMIN' }), true);
  assert.equal(isAdminPortalUrl({ pathname: '/', search: '?ascmin' }), true);
  assert.equal(isAdminPortalUrl({ pathname: '/', search: '?ascmin=1' }), true);
  assert.equal(isAdminPortalUrl({ pathname: '/', search: '?route=/ascmin' }), true);
  assert.equal(isAdminPortalUrl({ pathname: '/', hash: '#/ascmin' }), true);
  assert.equal(isAdminPortalUrl({ pathname: '/', hash: '#ascmin' }), true);

  assert.equal(isAdminPortalUrl({ pathname: '/' }), false);
  assert.equal(isAdminPortalUrl({ pathname: '/admin' }), false);
  assert.equal(isAdminPortalUrl({ pathname: '/ascmin-fake' }), false);
  assert.equal(isAdminPortalUrl({ pathname: '/chat', search: '?view=tariffs' }), false);
});

test('getPublicReturnUrl strips /ascmin parameters and preserves unrelated query params', () => {
  assert.equal(getPublicReturnUrl({ pathname: '/ascmin', search: '', hash: '' }), '/');
  assert.equal(getPublicReturnUrl({ pathname: '/ascmin/', search: '?foo=1', hash: '' }), '/?foo=1');
  assert.equal(getPublicReturnUrl({ pathname: '/', search: '?ascmin=1&tab=chat', hash: '' }), '/?tab=chat');
  assert.equal(getPublicReturnUrl({ pathname: '/', search: '', hash: '#/ascmin' }), '/');
});

test('canAccessAdminCrud requires both /ascmin route and authenticated user', () => {
  assert.equal(canAccessAdminCrud(false, { uid: 'u1', email: 'admin@ascomp.id' }), false);
  assert.equal(canAccessAdminCrud(true, null), false);
  assert.equal(canAccessAdminCrud(true, undefined), false);
  assert.equal(canAccessAdminCrud(true, { uid: '', email: 'admin@ascomp.id' }), false);
  assert.equal(canAccessAdminCrud(true, { uid: 'admin-uid-1', email: 'admin@ascomp.id' }), true);
});

test('mapFirebaseAuthError maps Firebase Auth codes to clear Indonesian messages', () => {
  assert.match(mapFirebaseAuthError({ code: 'auth/invalid-credential' }), /Email atau password admin salah/i);
  assert.match(mapFirebaseAuthError({ code: 'auth/operation-not-allowed' }), /Email & Password belum diaktifkan/i);
  assert.match(mapFirebaseAuthError({ code: 'auth/too-many-requests' }), /Terlalu banyak percobaan/i);
});
