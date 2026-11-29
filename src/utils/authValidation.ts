export type AuthFieldErrorCode =
  | 'invalidEmail'
  | 'passwordRequired'
  | 'passwordTooShort'
  | 'passwordsMismatch'
  | 'nameTooLong';

export interface AuthValidationResult {
  valid: boolean;
  errors: Partial<Record<'displayName' | 'email' | 'password' | 'confirmPassword', AuthFieldErrorCode>>;
}

const SIMPLE_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmailAddress(email: string): boolean {
  const trimmed = email.trim();
  return trimmed.length >= 5 && trimmed.length <= 200 && SIMPLE_EMAIL_RE.test(trimmed);
}

export function validateEmailPasswordSignIn(input: {
  email: string;
  password: string;
}): AuthValidationResult {
  const errors: AuthValidationResult['errors'] = {};
  if (!isValidEmailAddress(input.email)) {
    errors.email = 'invalidEmail';
  }
  if (input.password.length === 0) {
    errors.password = 'passwordRequired';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateEmailPasswordSignUp(input: {
  displayName: string;
  email: string;
  password: string;
  confirmPassword: string;
}): AuthValidationResult {
  const errors: AuthValidationResult['errors'] = {};
  if (input.displayName.trim().length > 100) {
    errors.displayName = 'nameTooLong';
  }
  if (!isValidEmailAddress(input.email)) {
    errors.email = 'invalidEmail';
  }
  if (input.password.length < 6) {
    errors.password = 'passwordTooShort';
  }
  if (input.confirmPassword !== input.password) {
    errors.confirmPassword = 'passwordsMismatch';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validatePasswordResetEmail(email: string): AuthValidationResult {
  const errors: AuthValidationResult['errors'] = {};
  if (!isValidEmailAddress(email)) {
    errors.email = 'invalidEmail';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export type MappedAuthErrorKey =
  | 'authPopupClosed'
  | 'authPopupBlocked'
  | 'authProviderDisabled'
  | 'authEmailInUse'
  | 'authInvalidEmail'
  | 'authWeakPassword'
  | 'authInvalidCredentials'
  | 'authAccountExistsDifferentProvider'
  | 'authTooManyRequests'
  | 'authFailed';

export function mapFirebaseAuthErrorCode(err: unknown): MappedAuthErrorKey {
  const code =
    err && typeof err === 'object' && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';

  switch (code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'authPopupClosed';
    case 'auth/popup-blocked':
      return 'authPopupBlocked';
    case 'auth/operation-not-allowed':
    case 'auth/admin-restricted-operation':
    case 'auth/unauthorized-domain':
    case 'auth/operation-not-supported-in-this-environment':
      return 'authProviderDisabled';
    case 'auth/email-already-in-use':
      return 'authEmailInUse';
    case 'auth/invalid-email':
      return 'authInvalidEmail';
    case 'auth/weak-password':
      return 'authWeakPassword';
    case 'auth/wrong-password':
    case 'auth/user-not-found':
    case 'auth/invalid-credential':
    case 'auth/invalid-login-credentials':
      return 'authInvalidCredentials';
    case 'auth/account-exists-with-different-credential':
      return 'authAccountExistsDifferentProvider';
    case 'auth/too-many-requests':
      return 'authTooManyRequests';
    default:
      return 'authFailed';
  }
}
