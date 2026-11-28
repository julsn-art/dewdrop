import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isValidEmailAddress,
  mapFirebaseAuthErrorCode,
  validateEmailPasswordSignIn,
  validateEmailPasswordSignUp,
  validatePasswordResetEmail,
} from './authValidation';

test('isValidEmailAddress accepts valid emails and rejects malformed ones', () => {
  assert.equal(isValidEmailAddress('user@example.com'), true);
  assert.equal(isValidEmailAddress('  max.mustermann+app@domain.de  '), true);
  assert.equal(isValidEmailAddress(''), false);
  assert.equal(isValidEmailAddress('not-an-email'), false);
  assert.equal(isValidEmailAddress('missing@tld'), false);
  assert.equal(isValidEmailAddress('a@b.c'), false);
});

test('validateEmailPasswordSignIn enforces email format and non-empty password', () => {
  const empty = validateEmailPasswordSignIn({ email: '', password: '' });
  assert.equal(empty.valid, false);
  assert.equal(empty.errors.email, 'invalidEmail');
  assert.equal(empty.errors.password, 'passwordRequired');

  const ok = validateEmailPasswordSignIn({
    email: 'alex@example.org',
    password: 'secret',
  });
  assert.equal(ok.valid, true);
  assert.deepEqual(ok.errors, {});
});

test('validateEmailPasswordSignUp enforces min length, matching passwords, and name limit', () => {
  const bad = validateEmailPasswordSignUp({
    displayName: 'A'.repeat(101),
    email: 'invalid',
    password: '123',
    confirmPassword: '456',
  });
  assert.equal(bad.valid, false);
  assert.equal(bad.errors.displayName, 'nameTooLong');
  assert.equal(bad.errors.email, 'invalidEmail');
  assert.equal(bad.errors.password, 'passwordTooShort');
  assert.equal(bad.errors.confirmPassword, 'passwordsMismatch');

  const good = validateEmailPasswordSignUp({
    displayName: 'Julian',
    email: 'julian@example.de',
    password: 'strongPassword1',
    confirmPassword: 'strongPassword1',
  });
  assert.equal(good.valid, true);
  assert.deepEqual(good.errors, {});
});

test('validatePasswordResetEmail validates email format', () => {
  assert.equal(validatePasswordResetEmail('bad').valid, false);
  assert.equal(validatePasswordResetEmail('user@example.com').valid, true);
});

test('mapFirebaseAuthErrorCode maps common Firebase auth codes reliably', () => {
  assert.equal(
    mapFirebaseAuthErrorCode({ code: 'auth/operation-not-allowed' }),
    'authProviderDisabled'
  );
  assert.equal(
    mapFirebaseAuthErrorCode({ code: 'auth/email-already-in-use' }),
    'authEmailInUse'
  );
  assert.equal(
    mapFirebaseAuthErrorCode({ code: 'auth/invalid-credential' }),
    'authInvalidCredentials'
  );
  assert.equal(
    mapFirebaseAuthErrorCode({ code: 'auth/weak-password' }),
    'authWeakPassword'
  );
  assert.equal(
    mapFirebaseAuthErrorCode({ code: 'auth/popup-closed-by-user' }),
    'authPopupClosed'
  );
  assert.equal(
    mapFirebaseAuthErrorCode({ code: 'auth/account-exists-with-different-credential' }),
    'authAccountExistsDifferentProvider'
  );
  assert.equal(mapFirebaseAuthErrorCode(new Error('unknown')), 'authFailed');
});
